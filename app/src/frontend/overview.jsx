// The SCAR list under Queues: what needs the engineer, what is with suppliers, and why parts keep failing.
import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Button, DynamicTable, EmptyState, Heading, Inline, Link, Lozenge, Pressable, SectionMessage, Spinner, Stack, xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { Spot, Text, StateLozenge, TourCard, fmtDate, useTour } from './common';

const TILES = [
  { id: 'you', label: 'Needs you', empty: 'Nothing needs you right now', hint: 'Replies to decide on, repeats and overdue suppliers appear here.' },
  { id: 'supplier', label: 'With suppliers', empty: 'Nothing is with suppliers', hint: 'SCARs waiting for a reply appear here.' },
  { id: 'watching', label: 'Watching', empty: 'No watch is running', hint: 'Accepted SCARs stay here until their watch ends.' },
  { id: 'closed', label: 'Closed', empty: 'No closed SCARs yet', hint: 'SCARs closed as effective appear here.' },
];
const TOUR = [
  { id: 'tiles', title: 'Start with Needs you', text: 'Choose a count to filter the list.' },
  { id: 'table', title: 'One next step per SCAR', text: 'Open a SCAR to do it from the Same Fault panel.' },
  { id: 'causes', title: 'See what keeps failing', text: 'Root causes come from each supplier’s own replies.' },
];

const tile = { padding: 'space.200', borderRadius: 'radius.medium', borderWidth: 'border.width', borderStyle: 'solid', width: '168px' };
const tileOff = xcss({ ...tile, borderColor: 'color.border', backgroundColor: 'elevation.surface', ':hover': { backgroundColor: 'elevation.surface.hovered' } });
const tileOn = xcss({ ...tile, borderColor: 'color.border.selected', backgroundColor: 'color.background.selected' });
// Root-cause bars: one unit of width per SCAR. Red means the supplier gave the same cause again, as in the panel.
const UNIT = 96;
const MAX_UNITS = 6;
const supplierCol = xcss({ width: '176px' });
const causeCol = xcss({ width: '152px' });
const bar = (n, repeated) => xcss({ width: `${Math.min(n, MAX_UNITS) * UNIT}px`, height: '20px', borderRadius: 'radius.small', backgroundColor: repeated ? 'color.background.danger.bold' : 'color.background.information.bold' });

/** How often each supplier gave the same kind of root cause. Counts are small whole numbers, so each bar is labelled. */
function Causes({ items }) {
  return (
    <Stack space="space.100">
      {items.map((c, i) => (
        <Inline key={`${c.supplier} ${c.cause}`} space="space.150" alignBlock="center">
          <Box xcss={supplierCol}><Text>{items[i - 1]?.supplier === c.supplier ? '' : c.supplier}</Text></Box>
          <Box xcss={causeCol}><Text color="color.text.subtle">{c.cause}</Text></Box>
          <Box xcss={bar(c.count, c.count > 1)} />
          <Text weight="medium">{`${c.count} SCAR${c.count === 1 ? '' : 's'}`}</Text>
          {c.count > 1 ? <Lozenge appearance="removed">Repeat</Lozenge> : null}
        </Inline>
      ))}
    </Stack>
  );
}

const HEAD = {
  cells: [
    { key: 'key', content: 'SCAR', isSortable: true, width: 9 },
    { key: 'summary', content: 'Problem', width: 33 },
    { key: 'supplier', content: 'Supplier', isSortable: true, width: 16 },
    { key: 'status', content: 'Status', isSortable: true, width: 17 },
    { key: 'next', content: 'Next step', width: 15 },
    { key: 'raised', content: 'Raised', isSortable: true, width: 10 },
  ],
};

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [group, setGroup] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const d = await invoke('getOverview');
      setData(d);
      // Open on the first group with something in it, starting with the engineer's own work.
      setGroup((g) => g || TILES.find((t) => d.counts?.[t.id])?.id || 'you');
    } catch (e) {
      setError(e?.message || 'Try again in a moment.');
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const steps = data?.causes?.length ? TOUR : TOUR.slice(0, 2);
  const tour = useTour('overview', steps, Boolean(data?.rows?.length));

  if (error) return <SectionMessage appearance="error" title="Couldn't load the SCARs"><Stack space="space.100"><Text>{error}</Text><Inline><Button onClick={load}>Try again</Button></Inline></Stack></SectionMessage>;
  if (!data) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading…</Text></Inline>;
  if (!data.configured) return <EmptyState header="Same Fault isn't set up yet" description="A Jira admin can choose the service project in Jira settings, under Apps." />;
  if (!data.rows.length) return <EmptyState header="No SCARs yet" description="Supplier corrective action requests appear here as soon as they are raised." />;

  const current = TILES.find((t) => t.id === group) || TILES[0];
  const rows = data.rows.filter((r) => r.group === current.id).map((r) => ({
    key: r.key,
    cells: [
      { key: r.key, content: <Link href={`/browse/${r.key}`}>{r.key}</Link> },
      { key: r.summary, content: <Text maxLines={2}>{r.summary}</Text> },
      { key: r.supplier, content: r.supplier },
      { key: r.label, content: <StateLozenge label={r.label} type={r.type} /> },
      { key: r.next, content: r.next },
      { key: r.raisedOn, content: fmtDate(r.raisedOn) },
    ],
  }));

  return (
    <Stack space="space.300">
      <Inline spread="space-between" alignBlock="center">
        <Text color="color.text.subtle">Every supplier corrective action request (SCAR) you can see.</Text>
        <Button appearance="subtle" onClick={tour.start}>Take the tour</Button>
      </Inline>
      <TourCard tour={tour} />
      <Spot tour={tour} id="tiles">
        <Inline space="space.150" shouldWrap rowSpace="space.150">
          {TILES.map((t) => (
            <Pressable key={t.id} xcss={t.id === current.id ? tileOn : tileOff} onClick={() => setGroup(t.id)}>
              <Stack space="space.050" alignInline="start">
                <Heading as="span" size="large">{String(data.counts[t.id])}</Heading>
                <Text as="span" color="color.text.subtle">{t.label}</Text>
              </Stack>
            </Pressable>
          ))}
        </Inline>
      </Spot>
      <Spot tour={tour} id="table">
        {rows.length
          ? <DynamicTable key={current.id} caption={current.label} head={HEAD} rows={rows} rowsPerPage={15} />
          : <EmptyState header={current.empty} description={current.hint} />}
      </Spot>
      {data.causes.length ? (
        <Spot tour={tour} id="causes">
          <Stack space="space.150">
            <Heading size="medium">Root causes by supplier</Heading>
            <Causes items={data.causes} />
          </Stack>
        </Spot>
      ) : null}
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
