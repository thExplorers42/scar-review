import React, { useCallback, useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Box, Button, Checkbox, Heading, Inline, Label, Link, Lozenge, Modal, ModalBody, ModalFooter,
  ModalHeader, ModalTitle, ModalTransition, SectionMessage, Spinner, Stack, Strong, Text, TextArea, Textfield, Tooltip, xcss,
} from '@forge/react';
import { events, invoke } from '@forge/bridge';
import { acceptDraft, questionsDraft, repeatDraft } from '../lib/draft';

const quoteBox = xcss({ backgroundColor: 'color.background.neutral', borderRadius: 'border.radius', padding: 'space.100' });
const card = xcss({ borderColor: 'color.border', borderWidth: 'border.width', borderStyle: 'solid', borderRadius: 'border.radius', padding: 'space.150' });
// Grows to fill the row from a zero base, so a long finding title wraps instead of squeezing the lozenge beside it.
const fill = xcss({ flexGrow: 1, width: '0px' });
const KIND = { missing: { label: 'Missing', appearance: 'default' }, weak: { label: 'Weak', appearance: 'moved' }, history: { label: 'Repeat', appearance: 'removed' }, followup: { label: 'Follow-up', appearance: 'new' } };
const OUTCOME_APPEARANCE = (o) => (o.startsWith('accepted, then came back') ? 'removed' : o === 'closed as effective' ? 'success' : o.startsWith('accepted') ? 'inprogress' : 'default');

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const listText = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const fmtWhen = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

// Reviews saved before sources had short names show the part of the label before the colon.
const sourceName = (src) => src?.short || String(src?.label || '').split(':')[0];

const Quote = ({ children }) => (children ? <Box xcss={quoteBox}><Text size="small">“{children}”</Text></Box> : null);

const Confirm = ({ title, children, confirmLabel, onConfirm, onClose, busy }) => (
  <ModalTransition>
    <Modal onClose={onClose}>
      <ModalHeader><ModalTitle>{title}</ModalTitle></ModalHeader>
      <ModalBody>{children}</ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose} isDisabled={busy}>Cancel</Button>
        <Button appearance="primary" onClick={onConfirm} isDisabled={busy}>{busy ? 'Working…' : confirmLabel}</Button>
      </ModalFooter>
    </Modal>
  </ModalTransition>
);

/** One finding: what is missing or weak, the question that goes to the supplier, and why we ask it. */
function Finding({ f, onToggle, checked }) {
  const kind = KIND[f.kind] || KIND.missing;
  return (
    <Box xcss={card}>
      <Stack space="space.075">
        <Inline alignBlock="start" space="space.100">
          <Box xcss={fill}><Checkbox isChecked={checked} onChange={() => onToggle(f.id)} label={f.title} /></Box>
          <Lozenge appearance={kind.appearance}>{kind.label}</Lozenge>
        </Inline>
        {f.earlier ? (
          // A repeat: the answers side by side are the point, so this reply and every earlier one are quoted in full.
          <Stack space="space.050">
            <Text size="small" color="color.text.subtle">This reply:</Text>
            <Quote>{f.quote}</Quote>
            {(f.earlier.all || [f.earlier]).map((e) => (
              <Stack key={e.key} space="space.050">
                <Text size="small" color="color.text.subtle">{e.key}, {fmtDate(e.date)} ({e.outcome}):</Text>
                <Quote>{e.quote}</Quote>
              </Stack>
            ))}
          </Stack>
        ) : null}
        <Text size="small">{f.question}{f.askedBefore ? ' (We asked this before.)' : ''}</Text>
        <Text size="small" color="color.text.subtlest">
          Why we ask:{' '}
          {f.source?.url
            ? <Tooltip content={f.source.label}><Link href={f.source.url} openNewTab>{sourceName(f.source)}</Link></Tooltip>
            : sourceName(f.source)}
        </Text>
      </Stack>
    </Box>
  );
}

/** A repeat the supplier has answered with a new kind of fix: context for the decision, not a question. */
function RepeatAnswered({ f, supplier }) {
  const keys = (f.earlier?.all || [f.earlier]).map((e) => e.key);
  const before = f.resolved.priorFix ? `, ${keys.length > 1 ? 'each ' : ''}fixed by ${f.resolved.priorFix}` : '';
  return (
    <SectionMessage appearance="information" title={f.title}>
      <Stack space="space.075">
        <Text size="small">{supplier || 'The supplier'} gave the same root cause in {listText(keys)}{before}. This time the fix changes the process:</Text>
        <Quote>{f.resolved.quote}</Quote>
      </Stack>
    </SectionMessage>
  );
}

/** Earlier SCARs from the same supplier, newest first, with how each one ended. */
function History({ items, supplier }) {
  if (!items?.length) return null;
  return (
    <Stack space="space.100">
      <Heading size="xxsmall">Earlier SCARs from {supplier || 'this supplier'}</Heading>
      {items.map((h) => (
        <Stack key={h.key} space="space.025">
          <Inline space="space.100" alignBlock="center" shouldWrap>
            <Link href={`/browse/${h.key}`}>{h.key}</Link>
            <Lozenge appearance={h.cameBack ? 'removed' : OUTCOME_APPEARANCE(h.outcome)}>{h.cameBack ? 'Failed again' : h.outcome}</Lozenge>
            <Text size="small" color="color.text.subtlest">{fmtDate(h.created)}</Text>
          </Inline>
          <Text size="small" color="color.text.subtle" maxLines={1}>{h.summary}</Text>
        </Stack>
      ))}
    </Stack>
  );
}

/** The five 8D sections and whether the latest review found each one complete. */
function Checklist({ items }) {
  return (
    <Stack space="space.050">
      {items.map((c) => (
        <Text key={c.id} size="small" color={c.done ? 'color.text' : 'color.text.subtle'}>{c.done ? '✓' : '○'} {c.label || c.text.split(':')[0]}</Text>
      ))}
    </Stack>
  );
}

function Footer({ review }) {
  if (!review) return null;
  const replies = review.basedOn?.length || 0;
  return (
    <Text size="small" color="color.text.subtlest">
      Reviewed {fmtWhen(review.createdAt)} from {replies} supplier repl{replies === 1 ? 'y' : 'ies'} in {(review.totalMs / 1000).toFixed(0)}s
      {review.droppedQuotes ? `; ${review.droppedQuotes} unverifiable quote${review.droppedQuotes === 1 ? '' : 's'} discarded` : ''}. Every quote is checked word for word against the supplier's text.
    </Text>
  );
}

const App = () => {
  const [view, setView] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(null);
  const [included, setIncluded] = useState({});
  const [draft, setDraft] = useState('');
  const [edited, setEdited] = useState(false);
  const [pasted, setPasted] = useState('');
  const [watchDays, setWatchDays] = useState('90');
  const [part, setPart] = useState('');
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState(null);
  const polls = useRef(0);

  const lastSeq = useRef(null);
  const lastState = useRef(null);

  const load = useCallback(async () => {
    try {
      const v = await invoke('getPanel');
      setError(null);
      if (v?.review && v.review.seq !== lastSeq.current) {
        lastSeq.current = v.review.seq;
        const inc = {};
        (v.review.findings || []).forEach((f) => { inc[f.id] = Boolean(f.include); });
        setIncluded(inc);
        setDraft(questionsDraft({ issueKey: v.issueKey, contactName: v.scar.contactName, findings: v.review.findings || [], senderName: v.me }));
        setEdited(false);
      }
      if (v?.scar && v.scar.state !== lastState.current) {
        // "Reviewing now" notes are about the review that has just finished: drop them with it.
        if (lastState.current === 'reviewing') setNotice((n) => (n?.appearance === 'info' ? null : n));
        lastState.current = v.scar.state;
        setPart(v.scar.part || '');
        const days = v.scar.watchDays || v.watchDaysDefault || 90;
        setWatchDays(String(days));
        if (v.scar.state === 'ready' || v.scar.state === 'needs_more') {
          setNote(acceptDraft({ issueKey: v.issueKey, contactName: v.scar.contactName, watchUntil: new Date(Date.now() + days * 86400000).toISOString(), senderName: v.me }));
        }
        if (v.scar.state === 'repeat_found' && v.scar.repeat) {
          setDraft(repeatDraft({ issueKey: v.issueKey, contactName: v.scar.contactName, repeatKey: v.scar.repeat.key, repeatDate: v.scar.repeat.date, senderName: v.me }));
          setEdited(false);
        }
      }
      setView(v);
    } catch (e) {
      setError(e?.message || 'Could not load the review.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    let sub;
    try { sub = events.on('JIRA_ISSUE_CHANGED', () => load()); } catch { /* not available here */ }
    return () => { try { sub?.then?.((s) => s.unsubscribe()); } catch { /* ignore */ } };
  }, [load]);
  useEffect(() => {
    if (view?.scar?.state !== 'reviewing') { polls.current = 0; return undefined; }
    if (polls.current > 60) return undefined;
    const t = setTimeout(() => { polls.current += 1; load(); }, 3000);
    return () => clearTimeout(t);
  }, [view, load]);

  const run = async (fn, payload, done) => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await invoke(fn, payload);
      if (res && res.ok === false) { setNotice({ appearance: 'error', text: res.error }); return; }
      setModal(null);
      if (done) setNotice(done(res));
      await load();
    } catch (e) {
      setNotice({ appearance: 'error', text: e?.message || 'Something went wrong. Nothing was sent.' });
    } finally {
      setBusy(false);
    }
  };

  const toggle = (id) => {
    const next = { ...included, [id]: !included[id] };
    setIncluded(next);
    if (!edited && view?.review) {
      const findings = view.review.findings.map((f) => ({ ...f, include: next[f.id] }));
      setDraft(questionsDraft({ issueKey: view.issueKey, contactName: view.scar.contactName, findings, senderName: view.me }));
    }
  };

  if (error) return <SectionMessage appearance="error" title="Couldn't load the review"><Text>{error}</Text><Button onClick={load}>Try again</Button></SectionMessage>;
  if (!view) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading…</Text></Inline>;
  if (!view.isScar) {
    return (
      <Stack space="space.100">
        <Text>This request isn't set up as a supplier corrective action (SCAR).</Text>
        {view.couldBeScar ? <Button onClick={() => run('treatAsScar')} isDisabled={busy}>Set up as SCAR</Button> : null}
      </Stack>
    );
  }

  const { scar, review } = view;
  const findings = review?.findings || [];
  const asked = findings.filter((f) => included[f.id]);
  const pending = findings.filter((f) => f.pending);
  // A repeat the supplier has already answered (a new kind of process fix) is shown as a note, not as a question.
  const answeredRepeats = findings.filter((f) => f.kind === 'history' && f.resolved);
  const historyFindings = findings.filter((f) => f.kind === 'history' && !f.resolved);
  const otherFindings = findings.filter((f) => !f.pending && f.kind !== 'history');
  const askable = findings.filter((f) => !f.pending && !f.resolved);
  const answeredNotes = answeredRepeats.map((f) => <RepeatAnswered key={f.id} f={f} supplier={scar.supplierName} />);

  const who = scar.contactName ? `${scar.contactName}, ${scar.supplierName}` : scar.supplierName;
  const meta = [scar.part ? `Part ${scar.part}` : null, scar.lot ? `Lot ${scar.lot}` : null, scar.round > 1 ? `Round ${scar.round}` : null].filter(Boolean).join(' · ');
  const summary = String(review?.summary || '').replace(/^(the )?supplier says:?\s*/i, '');
  const repeatKeys = historyFindings.length ? [...new Set(historyFindings.flatMap((f) => [f.earlier?.key, ...(f.earlier?.others || [])]).filter(Boolean))] : [];
  // Demo data only: fills the dialog with the golden SCAR's supplier reply for this round (see resolvers demoReply).
  const fillDemoReply = async () => {
    setBusy(true);
    try {
      const r = await invoke('demoReply');
      if (r?.ok) setPasted(r.text);
      else setNotice({ appearance: 'error', text: r?.error || 'Could not load the demo reply.' });
    } catch (e) {
      setNotice({ appearance: 'error', text: e.message });
    } finally {
      setBusy(false);
    }
  };
  const pasteButton = <Button appearance="subtle" onClick={() => setModal('paste')} isDisabled={busy}>Add a reply received elsewhere</Button>;

  return (
    <Stack space="space.200">
      <Stack space="space.075">
        <Inline>
          <Lozenge appearance={{ success: 'success', moved: 'moved', removed: 'removed', inprogress: 'inprogress', new: 'new' }[view.lozenge?.type] || 'default'} isBold>{view.lozenge?.label}</Lozenge>
        </Inline>
        <Text weight="medium">{view.headline}</Text>
        <Stack space="space.0">
          {who ? <Text size="small" color="color.text.subtle">{who}</Text> : null}
          {meta ? <Text size="small" color="color.text.subtle">{meta}</Text> : null}
        </Stack>
        {scar.repeatOf ? <Text size="small" color="color.text.danger">Repeat of <Link href={`/browse/${scar.repeatOf}`}>{scar.repeatOf}</Link>: same supplier and part, inside its watch period.</Text> : null}
      </Stack>

      {notice ? <SectionMessage appearance={notice.appearance}><Text>{notice.text}</Text></SectionMessage> : null}

      {scar.newReplyAfterDecision ? (
        <SectionMessage appearance="warning" title="New reply after your decision">
          <Text>The supplier wrote again on {fmtDate(scar.newReplyAfterDecision.at)}.</Text>
          <Inline><Button onClick={() => run('reviewAgain')} isDisabled={busy}>Review it</Button></Inline>
        </SectionMessage>
      ) : null}

      {scar.state === 'reviewing' ? (
        <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text size="small">Checking the reply against each 8D step and this supplier's earlier SCARs. This takes about 15 seconds.</Text></Inline>
      ) : null}

      {scar.state === 'error' ? (
        <SectionMessage appearance="error">
          <Text>{scar.error?.message || 'Something went wrong while reviewing the reply.'}</Text>
          <Inline><Button onClick={() => run('reviewAgain')} isDisabled={busy}>Review again</Button></Inline>
        </SectionMessage>
      ) : null}

      {scar.state === 'needs_more' && review ? (
        <Stack space="space.150">
          {historyFindings.length ? (
            <SectionMessage appearance="warning" title={historyFindings[0].title}>
              <Text size="small">{scar.supplierName || 'The supplier'} gave the same answer in {listText(repeatKeys)}. {repeatKeys.length === 1 ? 'Both answers are' : repeatKeys.length === 2 ? 'All three answers are' : 'All the answers are'} quoted below.</Text>
            </SectionMessage>
          ) : null}
          {answeredNotes}
          {summary ? <Text size="small" color="color.text.subtle">Reply summary: {summary}</Text> : null}
          <Heading size="xxsmall">Questions to send ({asked.length} of {askable.length})</Heading>
          {historyFindings.map((f) => <Finding key={f.id} f={f} checked={Boolean(included[f.id])} onToggle={toggle} />)}
          {otherFindings.map((f) => <Finding key={f.id} f={f} checked={Boolean(included[f.id])} onToggle={toggle} />)}
          {pending.length ? <Text size="small" color="color.text.subtle">Promised for later, not asked now: {pending.map((p) => `${p.title.toLowerCase()}${p.pending.date ? ` (by ${fmtDate(p.pending.date)})` : p.pending.when ? ` (${p.pending.when})` : ''}`).join('; ')}.</Text> : null}
          <Stack space="space.050">
            <Label labelFor="draft">Message to {scar.contactName || 'the supplier'} (you can edit it)</Label>
            <TextArea id="draft" value={draft} minimumRows={8} resize="vertical" onChange={(e) => { setDraft(e.target.value); setEdited(true); }} />
          </Stack>
          <Inline space="space.100" shouldWrap>
            <Button appearance="primary" onClick={() => setModal('send')} isDisabled={busy || !asked.length || !draft.trim()}>Send to supplier</Button>
            <Button onClick={() => setModal('accept')} isDisabled={busy}>Accept anyway</Button>
            <Button appearance="subtle" onClick={() => run('reviewAgain')} isDisabled={busy}>Review again</Button>
          </Inline>
        </Stack>
      ) : null}

      {scar.state === 'ready' && review ? (
        <Stack space="space.150">
          {answeredNotes}
          {summary ? <Text size="small" color="color.text.subtle">Reply summary: {summary}</Text> : null}
          <Checklist items={view.checklist} />
          <Inline><Button appearance="primary" onClick={() => setModal('accept')} isDisabled={busy}>Accept response</Button></Inline>
        </Stack>
      ) : null}

      {scar.state === 'waiting_for_rest' && review ? (
        <Stack space="space.150">
          {summary ? <Text size="small" color="color.text.subtle">Reply summary: {summary}</Text> : null}
          <Checklist items={view.checklist} />
          <Text size="small">When the rest arrives by email or portal it is reviewed with this reply. If it comes to you directly, add it here.</Text>
          <Inline>{pasteButton}</Inline>
        </Stack>
      ) : null}

      {scar.state === 'awaiting_reply' ? (
        <Stack space="space.100">
          {scar.lastSentAt ? <Text size="small" color="color.text.subtle">Questions sent {fmtWhen(scar.lastSentAt)}.</Text> : null}
          {!scar.lastSentAt && scar.checklistSentAt ? <Text size="small" color="color.text.subtle">The 8D checklist was sent with the request on {fmtDate(scar.checklistSentAt)}.</Text> : null}
          <Text size="small">Replies by email or portal are reviewed automatically. If the supplier emailed you directly, forward the email to this request or add it here.</Text>
          <Inline>{pasteButton}</Inline>
        </Stack>
      ) : null}

      {scar.state === 'watching' ? (
        <Stack space="space.150">
          <Text size="small">If a new SCAR is raised for {scar.supplierName || 'this supplier'}{scar.part ? ` and part ${scar.part}` : ''} before then, it shows here as a repeat. When the watch ends with no repeat, you can close this as effective.</Text>
          {!scar.part ? <SectionMessage appearance="warning"><Text size="small">No part number is recorded, so repeats can't be matched. Add it below.</Text></SectionMessage> : null}
          <Inline space="space.100" alignBlock="end">
            <Stack space="space.050" grow="fill">
              <Label labelFor="part">Part number to watch</Label>
              <Textfield id="part" value={part} isCompact onChange={(e) => setPart(e.target.value)} />
            </Stack>
            <Button appearance="subtle" onClick={() => run('updateDetails', { part }, () => ({ appearance: 'success', text: 'Part number saved.' }))} isDisabled={busy || part === (scar.part || '')}>Save</Button>
          </Inline>
        </Stack>
      ) : null}

      {scar.state === 'repeat_found' && scar.repeat ? (
        <Stack space="space.150">
          <Text size="small"><Link href={`/browse/${scar.repeat.key}`}>{scar.repeat.key}</Link> was raised on {fmtDate(scar.repeat.date)} for the same supplier and part. Reopen this SCAR and ask {scar.supplierName || 'the supplier'} why the fix didn't hold, or mark {scar.repeat.key} as a different problem.</Text>
          <Stack space="space.050">
            <Label labelFor="repeat">Message to {scar.contactName || 'the supplier'} (you can edit it)</Label>
            <TextArea id="repeat" value={draft} minimumRows={6} onChange={(e) => { setDraft(e.target.value); setEdited(true); }} />
          </Stack>
          <Inline space="space.100" shouldWrap>
            <Button appearance="primary" onClick={() => setModal('repeat')} isDisabled={busy || !draft.trim()}>Reopen and send</Button>
            <Button appearance="subtle" onClick={() => run('dismissRepeat')} isDisabled={busy}>Not the same problem</Button>
          </Inline>
        </Stack>
      ) : null}

      {scar.state === 'watch_ended' ? (
        <Stack space="space.100">
          <Text size="small">The watch ran from {fmtDate(scar.acceptedAt)} to {fmtDate(scar.watchUntil)} with no new SCAR for this supplier and part.</Text>
          <Inline><Button appearance="primary" onClick={() => setModal('close')} isDisabled={busy}>Close as effective</Button></Inline>
        </Stack>
      ) : null}

      {scar.state === 'closed' && scar.closedAt ? <Text size="small" color="color.text.subtle">Closed on {fmtDate(scar.closedAt)}.</Text> : null}

      <History items={view.history} supplier={scar.supplierName} />
      {['needs_more', 'ready', 'waiting_for_rest'].includes(scar.state) ? <Footer review={review} /> : null}

      {modal === 'send' ? (
        <Confirm title="Send these questions?" confirmLabel="Send" busy={busy} onClose={() => setModal(null)} onConfirm={() => run('sendQuestions', { text: draft, includedIds: asked.map((f) => f.id) }, (r) => ({ appearance: 'success', text: `Sent to ${scar.contactName || 'the supplier'}.${r?.moved ? ` Status: ${r.moved}.` : ''}` }))}>
          <Text>This adds a public comment as you. Jira Service Management emails it to {scar.contactName || 'the supplier'}. {asked.length} question{asked.length === 1 ? '' : 's'} included.</Text>
        </Confirm>
      ) : null}

      {modal === 'accept' ? (
        <Confirm title="Accept this corrective action?" confirmLabel="Accept and start watch" busy={busy} onClose={() => setModal(null)} onConfirm={() => run('acceptResponse', { watchDays, part, note }, () => ({ appearance: 'success', text: 'Accepted. The effectiveness watch has started.' }))}>
          <Stack space="space.100">
            {asked.length && scar.state === 'needs_more' ? <SectionMessage appearance="warning"><Text size="small">{asked.length} question{asked.length === 1 ? ' is' : 's are'} still open. Accepting anyway is your call.</Text></SectionMessage> : null}
            <Label labelFor="days">Watch for repeats (days)</Label>
            <Textfield id="days" type="number" width={120} value={watchDays} onChange={(e) => setWatchDays(e.target.value)} />
            <Label labelFor="part2">Part number</Label>
            <Textfield id="part2" value={part} onChange={(e) => setPart(e.target.value)} />
            <Label labelFor="note">Note to the supplier (leave empty to send nothing)</Label>
            <TextArea id="note" value={note} minimumRows={6} onChange={(e) => setNote(e.target.value)} />
          </Stack>
        </Confirm>
      ) : null}

      {modal === 'close' ? (
        <Confirm title="Close as effective?" confirmLabel="Close as effective" busy={busy} onClose={() => setModal(null)} onConfirm={() => run('closeEffective', {}, () => ({ appearance: 'success', text: 'Closed as effective.' }))}>
          <Text>This adds an internal note and resolves the request.</Text>
        </Confirm>
      ) : null}

      {modal === 'repeat' ? (
        <Confirm title="Reopen and send?" confirmLabel="Send" busy={busy} onClose={() => setModal(null)} onConfirm={() => run('sendRepeatNotice', { text: draft }, () => ({ appearance: 'success', text: 'Sent. The SCAR is open again.' }))}>
          <Text>This adds a public comment as you and moves the request back to the supplier.</Text>
        </Confirm>
      ) : null}

      {modal === 'paste' ? (
        <Confirm title="Add a reply received elsewhere" confirmLabel="Add and review" busy={busy} onClose={() => setModal(null)} onConfirm={() => run('addExternalReply', { text: pasted }, () => { setPasted(''); return { appearance: 'info', text: 'Added as an internal comment. Reviewing now.' }; })}>
          <Stack space="space.100">
            <Text size="small">Paste the supplier's text. It is saved as an internal comment, so the supplier doesn't see it again, and reviewed like any reply.</Text>
            {view.demoReply ? (
              <Inline space="space.100" alignBlock="center">
                <Button appearance="subtle" isDisabled={busy} onClick={fillDemoReply}>Fill in the demo supplier's reply</Button>
                <Text size="small" color="color.text.subtlest">{view.demoReply > 1 ? 'Demo data, dated today. Also attaches the 3 documents it mentions.' : 'Demo data, dated today.'}</Text>
              </Inline>
            ) : null}
            <TextArea value={pasted} minimumRows={10} onChange={(e) => setPasted(e.target.value)} placeholder="Paste the supplier's reply" />
          </Stack>
        </Confirm>
      ) : null}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
