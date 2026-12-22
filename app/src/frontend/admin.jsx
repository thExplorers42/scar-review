// Setup page (Jira settings > Apps): choose the service project, options, example data, Rovo and MCP.
import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Button, Checkbox, Heading, HelperMessage, Inline, Label, Link, Lozenge, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition, ProgressBar, Select, SectionMessage, Spinner, Stack, Strong,
  Tab, TabList, TabPanel, Tabs, Textfield, xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { Spot, Text, TourCard, useTour } from './common';

const page = xcss({ maxWidth: '840px' });
const tabBody = xcss({ paddingBlock: 'space.300', width: '100%' });
const field = xcss({ maxWidth: '420px' });
const EXAMPLES = 6;

// Each step opens the tab it describes.
const TOUR = [
  { id: 'settings', tab: 0, title: 'Set how long to watch', text: 'After you accept a fix, a new SCAR for the same part in this period is flagged as a repeat.' },
  { id: 'examples', tab: 1, title: 'Explore with example data', text: 'Add six SCARs at different stages. Remove them at any time.' },
  { id: 'list', tab: 0, title: 'Work from the SCAR list', text: 'It shows every SCAR and its next step. Find it in your project under Queues.' },
];

const App = () => {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [deskId, setDeskId] = useState(null);
  const [changing, setChanging] = useState(false);
  const [watchDays, setWatchDays] = useState('90');
  const [checklist, setChecklist] = useState(true);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [tab, setTab] = useState(0);

  const load = useCallback(async () => {
    try {
      const d = await invoke('getSetup');
      setData(d);
      setLoadError(null);
      // Never guess the project on a site with several: the admin picks it.
      setDeskId((cur) => cur || d.settings.serviceDeskId || (d.desks.length === 1 ? d.desks[0].id : null));
      return d;
    } catch (e) {
      setLoadError(e?.message || 'Try again in a moment.');
      return null;
    }
  }, []);

  // The option fields are filled once, so the refresh while example data loads can't undo what the admin is typing.
  useEffect(() => {
    load().then((d) => {
      if (!d) return;
      setWatchDays(String(d.settings.watchDays || 90));
      setChecklist(d.settings.checklistOnCreate !== false);
    });
  }, [load]);

  // Refresh while example data loads.
  const examples = data?.settings?.demo;
  const loading = examples?.status === 'queued' || examples?.status === 'running';
  useEffect(() => {
    if (!loading) return undefined;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [loading, load]);

  const configured = Boolean(data?.settings?.requestTypeId && data?.requestType);
  const tour = useTour('setup', TOUR, configured);
  const tourTab = tour.step?.tab;
  useEffect(() => { if (tourTab !== undefined) setTab(tourTab); }, [tourTab]);

  const run = async (name, fn, done) => {
    setBusy(name); setMsg(null);
    try {
      const r = await fn();
      if (r && r.ok === false) setMsg({ appearance: 'error', text: r.error });
      else if (done) setMsg({ appearance: 'success', text: done });
      await load();
    } catch (e) {
      setMsg({ appearance: 'error', text: e.message || String(e) });
    } finally {
      setBusy('');
    }
  };

  if (!data && loadError) return <SectionMessage appearance="error" title="Couldn't load the settings"><Stack space="space.100"><Text>{loadError}</Text><Inline><Button onClick={load}>Try again</Button></Inline></Stack></SectionMessage>;
  if (!data) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading…</Text></Inline>;

  const s = data.settings;
  const desk = data.desks.find((d) => d.id === s.serviceDeskId);
  const options = data.desks.map((d) => ({ label: `${d.projectName} (${d.projectKey})`, value: d.id }));
  const message = msg ? <SectionMessage appearance={msg.appearance}><Text>{msg.text}</Text></SectionMessage> : null;

  const picker = options.length === 0
    ? <SectionMessage appearance="warning"><Text>No service projects found. Create a Jira Service Management project first.</Text></SectionMessage>
    : (
      <Stack space="space.200">
        <Box xcss={field}>
          <Label labelFor="desk">Service project</Label>
          <Select inputId="desk" placeholder="Choose a service project" options={options} value={options.find((o) => o.value === deskId) || null} onChange={(o) => setDeskId(o?.value || null)} />
          <HelperMessage>Adds the request type Supplier corrective action (SCAR).</HelperMessage>
        </Box>
        <Inline space="space.100">
          <Button appearance="primary" isDisabled={!deskId || Boolean(busy) || (configured && deskId === s.serviceDeskId)} onClick={() => run('setup', async () => { const r = await invoke('runSetup', { serviceDeskId: deskId }); if (r?.ok) setChanging(false); return r; })}>
            {busy === 'setup' ? 'Setting up…' : configured ? 'Use this project' : 'Set up'}
          </Button>
          {changing ? <Button appearance="subtle" onClick={() => { setChanging(false); setDeskId(s.serviceDeskId); }}>Cancel</Button> : null}
        </Inline>
      </Stack>
    );

  if (!configured) {
    return (
      <Box xcss={page}>
        <Stack space="space.300">
          <Stack space="space.100">
            <Heading size="medium">Catch the same fault before it comes back</Heading>
            <Text>Same Fault checks every supplier 8D reply, drafts the follow-up questions and watches for repeats. Choose the service project your suppliers use.</Text>
          </Stack>
          {message}
          {picker}
        </Stack>
      </Box>
    );
  }

  return (
    <Box xcss={page}>
      <Stack space="space.200">
        <Inline spread="space-between" alignBlock="center" space="space.200">
          <Spot tour={tour} id="list">
            <Inline space="space.150" alignBlock="center" shouldWrap>
              <Lozenge appearance="success" isBold>Active</Lozenge>
              <Text>Reviewing SCARs in <Strong>{desk ? `${desk.projectName} (${desk.projectKey})` : s.projectKey}</Strong></Text>
              {data.listUrl ? <Link href={data.listUrl}>Open the SCAR list</Link> : null}
            </Inline>
          </Spot>
          <Button appearance="subtle" onClick={tour.start}>Take the tour</Button>
        </Inline>
        <TourCard tour={tour} />
        {message}
        <Tabs id="setup-tabs" selected={tab} onChange={(i) => setTab(i)}>
          <TabList>
            <Tab>Settings</Tab>
            <Tab>Example data</Tab>
            <Tab>Rovo and MCP</Tab>
          </TabList>

          <TabPanel>
            <Box xcss={tabBody}>
              <Stack space="space.400">
                <Spot tour={tour} id="settings">
                  <Stack space="space.200">
                    <Heading size="small">Review options</Heading>
                    <Box xcss={field}>
                      <Label labelFor="watch">Watch for repeats (days)</Label>
                      <Textfield id="watch" type="number" width={120} value={watchDays} onChange={(e) => setWatchDays(e.target.value)} />
                      <HelperMessage>Starts when a response is accepted. You can change it for each SCAR.</HelperMessage>
                    </Box>
                    <Checkbox isChecked={checklist} onChange={(e) => setChecklist(e.target.checked)} label="Send suppliers the 8D checklist with every new SCAR" />
                    <Inline>
                      <Button appearance="primary" isDisabled={Boolean(busy)} onClick={() => run('options', () => invoke('saveOptions', { watchDays, checklistOnCreate: checklist }), 'Settings saved.')}>{busy === 'options' ? 'Saving…' : 'Save'}</Button>
                    </Inline>
                  </Stack>
                </Spot>
                <Stack space="space.200">
                  <Heading size="small">Service project</Heading>
                  {changing ? picker : (
                    <Stack space="space.200">
                      <Text>To let suppliers describe a problem on the portal, add Description and Attachment to the {data.requestType.name} request type in Project settings.</Text>
                      <Inline><Button onClick={() => setChanging(true)}>Change project</Button></Inline>
                    </Stack>
                  )}
                </Stack>
              </Stack>
            </Box>
          </TabPanel>

          <TabPanel>
            <Box xcss={tabBody}>
              <Spot tour={tour} id="examples">
                <Stack space="space.200">
                  <Stack space="space.075">
                    <Heading size="small">Six SCARs from three suppliers</Heading>
                    <Text>Each one is at a different stage. Contacts use your own email address, so notifications come only to you.</Text>
                  </Stack>
                  {loading ? (
                    <Stack space="space.100">
                      <Text>{examples.step || 'Starting'}…</Text>
                      <ProgressBar value={(examples.created || []).length / EXAMPLES} ariaLabel="Adding example data" />
                      <Text size="small" color="color.text.subtle">{(examples.created || []).length} of {EXAMPLES} SCARs</Text>
                    </Stack>
                  ) : null}
                  {examples?.status === 'error' ? <SectionMessage appearance="error" title="Example data stopped"><Text>{examples.error}</Text></SectionMessage> : null}
                  {examples?.status === 'done' ? (
                    <Stack space="space.200">
                      <Inline space="space.100" alignBlock="center" shouldWrap>
                        <Lozenge appearance="success">Added</Lozenge>
                        <Text>They are in the SCAR list.</Text>
                      </Inline>
                      <Inline><Button isDisabled={Boolean(busy)} onClick={() => setConfirmRemove(true)}>Remove example data</Button></Inline>
                    </Stack>
                  ) : null}
                  {!loading && examples?.status !== 'done' ? (
                    <Stack space="space.200">
                      {!data.myEmailVisible ? (
                        <Box xcss={field}>
                          <Label labelFor="email">Your email address</Label>
                          <Textfield id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                          <HelperMessage>Your profile hides it from apps.</HelperMessage>
                        </Box>
                      ) : null}
                      <Inline>
                        <Button appearance="primary" isDisabled={Boolean(busy) || (!data.myEmailVisible && !email.includes('@'))} onClick={() => run('demo', () => invoke('loadDemo', { email }))}>
                          {busy === 'demo' ? 'Adding suppliers…' : examples?.status === 'error' ? 'Try again' : 'Add example data'}
                        </Button>
                      </Inline>
                    </Stack>
                  ) : null}
                </Stack>
              </Spot>
            </Box>
          </TabPanel>

          <TabPanel>
            <Box xcss={tabBody}>
              <Stack space="space.300">
                <Stack space="space.075">
                  <Heading size="small">Rovo</Heading>
                  <Text>Open a SCAR, choose the <Strong>Same Fault</Strong> agent in Rovo chat and ask “Review this supplier's reply against their earlier reports”.</Text>
                </Stack>
                <Stack space="space.075">
                  <Heading size="small">MCP clients</Heading>
                  <Text>An organization admin turns on MCP tools for this app in Atlassian Administration.</Text>
                  <Inline><Link href="https://support.atlassian.com/rovo/docs/getting-started-with-the-atlassian-remote-mcp-server/" openNewTab>About the Atlassian Rovo MCP Server</Link></Inline>
                </Stack>
              </Stack>
            </Box>
          </TabPanel>
        </Tabs>
        <ModalTransition>
          {confirmRemove ? (
            <Modal onClose={() => setConfirmRemove(false)}>
              <ModalHeader><ModalTitle>Remove example data?</ModalTitle></ModalHeader>
              <ModalBody><Text>This deletes the six example SCARs. Your own SCARs, the suppliers and their contacts stay.</Text></ModalBody>
              <ModalFooter>
                <Button appearance="subtle" isDisabled={Boolean(busy)} onClick={() => setConfirmRemove(false)}>Cancel</Button>
                <Button appearance="danger" isDisabled={Boolean(busy)} onClick={() => run('remove', async () => { const r = await invoke('removeDemo'); setConfirmRemove(false); return r; }, 'Example data removed.')}>{busy === 'remove' ? 'Removing…' : 'Remove'}</Button>
              </ModalFooter>
            </Modal>
          ) : null}
        </ModalTransition>
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
