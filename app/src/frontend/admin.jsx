import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Button, Checkbox, Code, Heading, Inline, Label, Link, Lozenge, Select, SectionMessage, Spinner, Stack, Strong, Text, Textfield, xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const section = xcss({ borderColor: 'color.border', borderWidth: 'border.width', borderStyle: 'solid', borderRadius: 'border.radius', padding: 'space.200' });

const QUEUES = [
  ['Replies to review', 'scarState in ("needs_more", "ready", "waiting_for_rest", "error")'],
  ['Waiting for the supplier', 'scarState = "awaiting_reply"'],
  ['Watching after acceptance', 'scarState = "watching"'],
  ['Came back or watch ended', 'scarState in ("repeat_found", "watch_ended")'],
];

const App = () => {
  const [data, setData] = useState(null);
  const [deskId, setDeskId] = useState(null);
  const [watchDays, setWatchDays] = useState('90');
  const [checklist, setChecklist] = useState(true);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const load = useCallback(async () => {
    const d = await invoke('getSetup');
    setData(d);
    // Never guess the project on a site with several: the admin picks it.
    setDeskId((cur) => cur || d.settings.serviceDeskId || (d.desks.length === 1 ? d.desks[0].id : null));
    setWatchDays(String(d.settings.watchDays || 90));
    setChecklist(d.settings.checklistOnCreate !== false);
    return d;
  }, []);

  useEffect(() => { load(); }, [load]);

  // Poll while demo data loads.
  const demo = data?.settings?.demo;
  const loading = demo && (demo.status === 'queued' || demo.status === 'running');
  useEffect(() => {
    if (!loading) return undefined;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [loading, load]);

  const run = async (name, fn) => {
    setBusy(name); setMsg(null);
    try {
      const r = await fn();
      if (r && r.ok === false) setMsg({ appearance: 'error', text: r.error });
      await load();
    } catch (e) {
      setMsg({ appearance: 'error', text: e.message || String(e) });
    } finally {
      setBusy('');
    }
  };

  if (!data) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading setup…</Text></Inline>;

  const s = data.settings;
  const desk = data.desks.find((d) => d.id === s.serviceDeskId);
  const configured = Boolean(s.requestTypeId && data.requestType);
  const options = data.desks.map((d) => ({ label: `${d.projectName} (${d.projectKey})`, value: d.id }));

  return (
    <Stack space="space.300">
      <Text>SCAR review reads each supplier reply to a corrective action request (SCAR), checks it against the 8D steps your team expects, and drafts the follow-up questions. You confirm everything before it goes to the supplier.</Text>
      {msg && <SectionMessage appearance={msg.appearance}><Text>{msg.text}</Text></SectionMessage>}

      <Box xcss={section}>
        <Stack space="space.150">
          <Heading size="small">1. Service project</Heading>
          {configured
            ? <Inline space="space.100" alignBlock="center"><Lozenge appearance="success">Set up</Lozenge><Text>Requests of type <Strong>{data.requestType.name}</Strong> in <Strong>{desk ? `${desk.projectName} (${desk.projectKey})` : s.projectKey}</Strong> are reviewed.</Text></Inline>
            : <Text>Choose the service project your suppliers use. Setup adds the request type “Supplier corrective action (SCAR)” to it.</Text>}
          {options.length === 0
            ? <SectionMessage appearance="warning"><Text>No service projects found. Create a Jira Service Management project first.</Text></SectionMessage>
            : (
              <Stack space="space.100">
                <Label labelFor="desk">Service project</Label>
                <Select inputId="desk" placeholder="Choose a service project" options={options} value={options.find((o) => o.value === deskId) || null} onChange={(o) => setDeskId(o?.value || null)} />
                {/* Once set up, the button only appears when the admin picks a different project. */}
                {!configured || deskId !== s.serviceDeskId ? (
                  <Inline>
                    <Button appearance="primary" isDisabled={!deskId || Boolean(busy)} onClick={() => run('setup', () => invoke('runSetup', { serviceDeskId: deskId }))}>
                      {busy === 'setup' ? 'Setting up…' : configured ? 'Use this project instead' : 'Set up'}
                    </Button>
                  </Inline>
                ) : null}
              </Stack>
            )}
          {configured && <Text size="small">Suppliers can raise a SCAR from the portal, or you raise one on their behalf. Request types created by an app only have a Summary field: in Project settings, open Request types and add Description and Attachment to this form. Until then the problem statement goes to the supplier in the app’s first comment.</Text>}
        </Stack>
      </Box>

      <Box xcss={section}>
        <Stack space="space.150">
          <Heading size="small">2. Options</Heading>
          <Stack space="space.050">
            <Label labelFor="watch">Days to watch for a repeat after you accept a response</Label>
            <Textfield id="watch" type="number" width={120} value={watchDays} onChange={(e) => setWatchDays(e.target.value)} />
          </Stack>
          <Checkbox isChecked={checklist} onChange={(e) => setChecklist(e.target.checked)} label="When a SCAR is raised, post the 8D checklist to the supplier" />
          <Inline>
            <Button isDisabled={Boolean(busy)} onClick={() => run('options', () => invoke('saveOptions', { watchDays, checklistOnCreate: checklist }))}>{busy === 'options' ? 'Saving…' : 'Save options'}</Button>
          </Inline>
        </Stack>
      </Box>

      <Box xcss={section}>
        <Stack space="space.150">
          <Heading size="small">3. Queues</Heading>
          <Text>Review progress is stored on each request and can be searched. Add these queues in your service project (Queues, then New queue, then switch to JQL):</Text>
          {QUEUES.map(([name, jql]) => (
            <Stack key={name} space="space.050">
              <Text><Strong>{name}</Strong></Text>
              <Code>{`project = ${s.projectKey || 'YOURKEY'} AND ${jql} ORDER BY updated DESC`}</Code>
            </Stack>
          ))}
          <Text size="small">Other searchable fields: scarSupplier (organization ID), scarPart, scarQuestions, scarWatchUntil, scarPromisedBy, scarLastReply, scarRaised.</Text>
        </Stack>
      </Box>

      <Box xcss={section}>
        <Stack space="space.150">
          <Heading size="small">4. Demo data (optional)</Heading>
          <Text>Adds three fictional suppliers with one contact each, three SCARs imported as supplier history (one has finished its watch and can be closed as effective), and three open SCARs: one ready to accept, one with a full 8D still to come, and one waiting for the supplier’s reply. Contacts use plus-addresses of your own email address, so any notification goes only to you.</Text>
          {demo?.status === 'done' && (
            <SectionMessage appearance="success"><Text>Demo data added: {(demo.created || []).join(', ')}.</Text></SectionMessage>
          )}
          {demo?.status === 'done' && !confirmRemove && (
            <Inline><Button appearance="subtle" isDisabled={Boolean(busy)} onClick={() => setConfirmRemove(true)}>Remove demo data</Button></Inline>
          )}
          {demo?.status === 'done' && confirmRemove && (
            <SectionMessage appearance="warning">
              <Stack space="space.100">
                <Text>This deletes every request labelled demo-data in this project. The demo contacts stay, so you can add the demo again.</Text>
                <Inline space="space.100">
                  <Button appearance="danger" isDisabled={Boolean(busy)} onClick={() => run('remove', async () => { const r = await invoke('removeDemo'); setConfirmRemove(false); return r; })}>
                    {busy === 'remove' ? 'Removing…' : 'Remove demo data'}
                  </Button>
                  <Button appearance="subtle" isDisabled={Boolean(busy)} onClick={() => setConfirmRemove(false)}>Cancel</Button>
                </Inline>
              </Stack>
            </SectionMessage>
          )}
          {loading && <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>{demo.step || 'Starting'}… ({(demo.created || []).length} of 6 requests)</Text></Inline>}
          {demo?.status === 'error' && <SectionMessage appearance="error"><Text>Demo data stopped: {demo.error}</Text></SectionMessage>}
          {!data.myEmailVisible && !loading && demo?.status !== 'done' && (
            <Stack space="space.050">
              <Label labelFor="email">Your email address (your profile hides it from apps)</Label>
              <Textfield id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Stack>
          )}
          {!loading && demo?.status !== 'done' && (
            <Inline>
              <Button isDisabled={!configured || Boolean(busy) || (!data.myEmailVisible && !email.includes('@'))} onClick={() => run('demo', () => invoke('loadDemo', { email }))}>
                {busy === 'demo' ? 'Creating suppliers…' : demo?.status === 'error' ? 'Try again' : 'Add demo data'}
              </Button>
            </Inline>
          )}
          {!configured && <Text size="small">Set up a service project first.</Text>}
        </Stack>
      </Box>

      <Box xcss={section}>
        <Stack space="space.150">
          <Heading size="small">5. Rovo</Heading>
          <Text>The SCAR reviewer agent and its actions appear in Rovo chat once the app is installed. To use the same actions from an MCP client, an organization admin turns on MCP tools for this app in Atlassian Administration.</Text>
          <Link href="https://support.atlassian.com/rovo/docs/getting-started-with-the-atlassian-remote-mcp-server/" openNewTab>About the Atlassian Rovo MCP Server</Link>
        </Stack>
      </Box>
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
