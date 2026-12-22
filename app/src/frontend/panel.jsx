// The panel on a SCAR: where it stands, the one next step, and the supplier's own words behind each question.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Box, Button, Checkbox, EmptyState, Heading, HelperMessage, Icon, Inline, Label, Link, Lozenge, Modal, ModalBody, ModalFooter,
  ModalHeader, ModalTitle, ModalTransition, Pressable, ProgressTracker, SectionMessage, Spinner, Stack, TextArea, Textfield, Tooltip, xcss,
} from '@forge/react';
import { events, invoke } from '@forge/bridge';
import { acceptDraft, questionsDraft, repeatDraft } from '../lib/draft';
import { Spot, Text, StateLozenge, TourCard, fmtDate, fmtWhen, plural, useTour } from './common';

const TOUR = [
  { id: 'status', title: 'See where this SCAR stands', text: 'Supplier replies are checked as they arrive. The bar shows what comes next.' },
  { id: 'work', title: 'Do the next step here', text: 'Questions to send, responses to accept and repeats show up here. Nothing is sent until you confirm it.' },
  { id: 'history', title: 'Check what they said before', text: 'Earlier SCARs show the root cause given and how each one ended.' },
];

const quoteBox = xcss({ backgroundColor: 'color.background.neutral', borderRadius: 'radius.medium', padding: 'space.100' });
const list = xcss({ borderColor: 'color.border', borderWidth: 'border.width', borderStyle: 'solid', borderRadius: 'radius.medium', width: '100%' });
// Pressable is filled grey by default in Jira; a row is clear until hovered.
const rowStyle = xcss({ width: '100%', padding: 'space.100', borderRadius: 'radius.medium', backgroundColor: 'color.background.neutral.subtle', ':hover': { backgroundColor: 'color.background.neutral.subtle.hovered' } });
const rowStatic = xcss({ width: '100%', padding: 'space.100' });
const rowBody = xcss({ padding: 'space.100', paddingBlockStart: 'space.050' });
// Grows to fill the row from a zero base, so a long title wraps instead of squeezing what is beside it.
const fill = xcss({ flexGrow: 1, width: '0px' });

const listText = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
// Reviews saved before sources had short names show the part of the label before the colon.
const sourceName = (src) => src?.short || String(src?.label || '').split(':')[0];

const Quote = ({ children }) => (children ? <Box xcss={quoteBox}><Text size="small">“{children}”</Text></Box> : null);

const Confirm = ({ title, children, confirmLabel, onConfirm, onClose, busy, isDisabled, width }) => (
  <ModalTransition>
    <Modal onClose={onClose} width={width}>
      <ModalHeader><ModalTitle>{title}</ModalTitle></ModalHeader>
      <ModalBody>{children}</ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose} isDisabled={busy}>Cancel</Button>
        <Button appearance="primary" onClick={onConfirm} isDisabled={busy || isDisabled}>{busy ? 'Working…' : confirmLabel}</Button>
      </ModalFooter>
    </Modal>
  </ModalTransition>
);

/** One question to the supplier: tick to include it, with the reason we can ask it one tap away. */
function Finding({ f, onToggle, checked, hideTitle }) {
  return (
    <Stack space="space.075">
      <Checkbox isChecked={checked} onChange={() => onToggle(f.id)} label={hideTitle || f.kind === 'suggested' ? 'Ask about this' : f.title} />
      {f.earlier ? <Answers f={f} /> : null}
      <Text size="small">{f.question}{f.askedBefore ? ' (Asked before.)' : ''}</Text>
      {f.kind === 'suggested' ? (
        <Stack space="space.050">
          <Text size="small" color="color.text.subtle">Why: {f.reason}</Text>
          <Text size="small" color="color.text.subtlest">
            From {f.suggestedBy ? `${f.suggestedBy}'s` : 'an'} assistant, {fmtWhen(f.suggestedAt)}{f.earlierKey ? <> · See <Link href={`/browse/${f.earlierKey}`}>{f.earlierKey}</Link></> : null}
          </Text>
        </Stack>
      ) : null}
      {f.source?.url ? (
        <Text size="small" color="color.text.subtlest">
          Based on <Tooltip content={f.source.label}><Link href={f.source.url} openNewTab>{sourceName(f.source)}</Link></Tooltip>
        </Text>
      ) : null}
    </Stack>
  );
}

/** A repeat: this answer and every earlier one, newest first. Seeing them together is the point, so all are in full. */
function Answers({ f }) {
  return (
    <Stack space="space.075">
      <Stack space="space.025">
        <Text size="small" weight="medium">This reply</Text>
        <Quote>{f.quote}</Quote>
      </Stack>
      {(f.earlier.all || [f.earlier]).map((e) => (
        <Stack key={e.key} space="space.025">
          <Text size="small" color="color.text.subtle"><Link href={`/browse/${e.key}`}>{e.key}</Link> · {fmtDate(e.date)} · {e.outcome}</Text>
          <Quote>{e.quote}</Quote>
        </Stack>
      ))}
    </Stack>
  );
}

/** One line of the 8D list. With details it is a button that opens and closes them. */
function Row({ icon, title, badge, isOpen, onToggle, children }) {
  const line = (
    <Inline space="space.100" alignBlock="center">
      <Icon glyph={icon.glyph} color={icon.color} size="small" label={icon.label} />
      <Box xcss={fill}><Stack alignInline="start"><Text as="span" align="start" weight="medium">{title}</Text></Stack></Box>
      {badge}
      {children ? <Icon glyph={isOpen ? 'chevron-down' : 'chevron-right'} size="small" color="color.icon.subtle" label={isOpen ? 'Hide details' : 'Show details'} /> : null}
    </Inline>
  );
  if (!children) return <Box xcss={rowStatic}>{line}</Box>;
  return (
    <Box>
      <Pressable xcss={rowStyle} onClick={onToggle}>{line}</Pressable>
      {isOpen ? <Box xcss={rowBody}>{children}</Box> : null}
    </Box>
  );
}

const ICON = {
  done: { glyph: 'check-circle', color: 'color.icon.success', label: 'Covered' },
  ask: { glyph: 'warning', color: 'color.icon.warning', label: 'Question to ask' },
  repeat: { glyph: 'error', color: 'color.icon.danger', label: 'Repeat' },
  suggested: { glyph: 'comment', color: 'color.icon.information', label: 'Suggested' },
  later: { glyph: 'clock', color: 'color.icon.subtle', label: 'Promised for later' },
};

/** The reply against the 8D: repeats first, then the five steps, each one covered, promised or with questions to ask. */
function Steps({ view, findings, included, toggle, open, setOpen, canAsk }) {
  const flip = (id) => setOpen({ ...open, [id]: !open[id] });
  const repeats = findings.filter((f) => f.kind === 'history' && !f.resolved);
  const askable = findings.filter((f) => !f.pending && !f.resolved && f.kind !== 'history' && f.kind !== 'suggested');
  const suggested = canAsk ? findings.filter((f) => f.kind === 'suggested') : [];
  const late = findings.filter((f) => f.pending);
  const groups = [...view.checklist.map((c) => ({ id: c.id, label: c.label })), ...(askable.some((f) => f.group === 'followup') ? [{ id: 'followup', label: 'Earlier questions' }] : [])];
  return (
    <Box xcss={list}>
      <Stack>
        {repeats.map((f) => (
          <Row key={f.id} icon={ICON.repeat} title={f.title} badge={<Lozenge appearance="removed">Repeat</Lozenge>} isOpen={Boolean(open[f.id])} onToggle={() => flip(f.id)}>
            <Finding f={f} hideTitle checked={Boolean(included[f.id])} onToggle={toggle} />
          </Row>
        ))}
        {groups.map((g) => {
          const ask = canAsk ? askable.filter((f) => f.group === g.id) : [];
          const wait = late.filter((f) => f.group === g.id);
          // A repeated cause or fix is asked about in its own row above, so its step is not covered either.
          const again = canAsk && repeats.some((f) => (f.rule === 'H1' && g.id === 'cause') || (f.rule === 'H2' && g.id === 'action'));
          if (!ask.length && again) return <Row key={g.id} icon={ICON.repeat} title={g.label} badge={<Lozenge>See repeat</Lozenge>} />;
          if (!ask.length) {
            const due = wait.map((f) => f.pending.date).filter(Boolean).sort()[0];
            const badge = wait.length ? <Lozenge>{due ? `By ${fmtDate(due)}` : wait[0].pending.when || 'Promised'}</Lozenge> : null;
            return <Row key={g.id} icon={wait.length ? ICON.later : ICON.done} title={g.label} badge={badge} />;
          }
          return (
            <Row key={g.id} icon={ICON.ask} title={g.label} badge={<Lozenge appearance="moved">{`${ask.length} to ask`}</Lozenge>} isOpen={Boolean(open[g.id])} onToggle={() => flip(g.id)}>
              <Stack space="space.200">
                {ask.map((f) => <Finding key={f.id} f={f} checked={Boolean(included[f.id])} onToggle={toggle} />)}
                {wait.length ? <Text size="small" color="color.text.subtle">Promised for later: {wait.map((p) => p.title.toLowerCase()).join(', ')}.</Text> : null}
              </Stack>
            </Row>
          );
        })}
        {suggested.length ? (
          <Row icon={ICON.suggested} title="Suggested questions" badge={<Lozenge appearance="inprogress">{`${suggested.length} to check`}</Lozenge>} isOpen={Boolean(open.suggested)} onToggle={() => flip('suggested')}>
            <Stack space="space.200">
              {suggested.map((f) => <Finding key={f.id} f={f} checked={Boolean(included[f.id])} onToggle={toggle} />)}
            </Stack>
          </Row>
        ) : null}
      </Stack>
    </Box>
  );
}

/** A repeat the supplier has answered with a new kind of fix: good news for the decision, not a question. */
function RepeatAnswered({ f, supplier }) {
  const keys = (f.earlier?.all || [f.earlier]).map((e) => e.key);
  const before = f.resolved.priorFix ? `, ${keys.length > 1 ? 'each ' : ''}fixed by ${f.resolved.priorFix}` : '';
  return (
    <SectionMessage appearance="information" title={f.title}>
      <Stack space="space.075">
        <Text size="small">{supplier || 'The supplier'} gave the same root cause in {listText(keys)}{before}. This time the process changes:</Text>
        <Quote>{f.resolved.quote}</Quote>
      </Stack>
    </SectionMessage>
  );
}

/** Earlier SCARs from the same supplier, newest first: the root cause they gave and how each one ended. */
function History({ items, supplier }) {
  return (
    <Stack space="space.100">
      <Heading size="xsmall">Earlier SCARs from {supplier || 'this supplier'}</Heading>
      {items.map((h) => (
        <Tooltip key={h.key} content={`${h.summary} (${h.outcome})`}>
          <Inline space="space.100" alignBlock="center" shouldWrap>
            <Link href={`/browse/${h.key}`}>{h.key}</Link>
            <Text size="small" color="color.text.subtle">{fmtDate(h.created)}</Text>
            {h.cause ? <Text size="small">{h.cause}</Text> : null}
            <Lozenge appearance={h.cameBack ? 'removed' : h.outcome === 'closed as effective' ? 'success' : 'default'}>{h.cameBack ? 'Failed again' : h.outcome === 'closed as effective' ? 'Effective' : h.outcome.startsWith('accepted') ? 'Watching' : 'Open'}</Lozenge>
          </Inline>
        </Tooltip>
      ))}
    </Stack>
  );
}

function Footer({ review }) {
  const replies = review.basedOn?.length || 0;
  return (
    <Tooltip content="Every quote is checked word for word against the supplier's text.">
      <Text size="small" color="color.text.subtlest">
        Reviewed {fmtWhen(review.createdAt)} · {replies} repl{replies === 1 ? 'y' : 'ies'}{review.droppedQuotes ? ` · ${plural(review.droppedQuotes, 'unverified quote')} discarded` : ''}
      </Text>
    </Tooltip>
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
  const [pdfs, setPdfs] = useState([]);
  const [pdfNote, setPdfNote] = useState(null);
  const [fromPdf, setFromPdf] = useState('');
  const [watchDays, setWatchDays] = useState('90');
  const [part, setPart] = useState('');
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState(null);
  const [open, setOpen] = useState({});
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
        // Open what matters most: the first repeat. The other steps stay folded so the whole 8D fits in one view.
        const first = (v.review.findings || []).find((f) => f.kind === 'history' && !f.resolved);
        setOpen(first ? { [first.id]: true } : {});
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

  const hasHistory = Boolean(view?.history?.length);
  const tour = useTour('panel', hasHistory ? TOUR : TOUR.slice(0, 2), Boolean(view?.isScar));

  if (error) return <SectionMessage appearance="error" title="Couldn't load the review"><Stack space="space.100"><Text>{error}</Text><Inline><Button onClick={load}>Try again</Button></Inline></Stack></SectionMessage>;
  if (!view) return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text>Loading…</Text></Inline>;
  if (!view.isScar) {
    return (
      <EmptyState
        header="Not a SCAR yet"
        description="Set this request up as a supplier corrective action to review the supplier's replies."
        primaryAction={view.couldBeScar ? <Button appearance="primary" onClick={() => run('treatAsScar')} isDisabled={busy}>Set up as SCAR</Button> : undefined}
      />
    );
  }

  const { scar, review } = view;
  const findings = review?.findings || [];
  const asked = findings.filter((f) => included[f.id]);
  // A repeat the supplier has already answered (a new kind of process fix) is shown as a note, not as a question.
  const answeredNotes = findings.filter((f) => f.kind === 'history' && f.resolved).map((f) => <RepeatAnswered key={f.id} f={f} supplier={scar.supplierName} />);
  const to = scar.contactName || 'the supplier';
  const meta = [scar.supplierName, scar.part ? `Part ${scar.part}` : null, scar.lot ? `Lot ${scar.lot}` : null, scar.round > 1 ? `Round ${scar.round}` : null].filter(Boolean).join(' · ');
  const summary = String(review?.summary || '').replace(/^(the )?supplier says:?\s*/i, '').replace(/^[a-z]/, (c) => c.toUpperCase());

  // PDFs are looked up each time the dialog opens, so one attached a moment ago is there.
  const openReply = () => {
    setPdfNote(null);
    setModal('paste');
    invoke('listPdfs').then((r) => setPdfs(r || [])).catch(() => setPdfs([]));
  };

  /** Puts a PDF's text in the box. Text the engineer typed is kept; text from another PDF is replaced. */
  const usePdf = async (file) => {
    setBusy(true);
    setPdfNote(null);
    try {
      const r = await invoke('readPdf', { id: file.id });
      if (r?.ok) {
        const typed = pasted === fromPdf ? '' : pasted.trim();
        const next = typed ? `${typed}\n\n${r.text}` : r.text;
        setPasted(next);
        setFromPdf(next);
        setPdfNote({ appearance: r.cut ? 'warning' : 'information', text: r.cut ? `Only the first part of ${r.filename} fits. Check it and add what is missing.` : `Text from ${r.filename}. Check it against the PDF before you add it.` });
      } else setPdfNote({ appearance: 'warning', text: r?.error || "This PDF can't be read. Paste the text instead." });
    } catch {
      setPdfNote({ appearance: 'warning', text: "This PDF can't be read. Paste the text instead." });
    } finally {
      setBusy(false);
    }
  };

  // Example data only: inserts the example SCAR's supplier reply for this round (see resolvers exampleReply).
  const insertExample = async () => {
    setBusy(true);
    try {
      const r = await invoke('exampleReply');
      if (r?.ok) setPasted(r.text);
      else setNotice({ appearance: 'error', text: r?.error || 'Could not load the example reply.' });
    } catch (e) {
      setNotice({ appearance: 'error', text: e.message });
    } finally {
      setBusy(false);
    }
  };

  const steps = (canAsk) => <Steps view={view} findings={findings} included={included} toggle={toggle} open={open} setOpen={setOpen} canAsk={canAsk} />;
  const summaryLine = summary ? <Text size="small" color="color.text.subtle">{summary}</Text> : null;

  /** The part of the panel that changes with the state: what the engineer looks at and the one primary button. */
  const work = () => {
    switch (scar.state) {
      case 'reviewing':
        return <Inline space="space.100" alignBlock="center"><Spinner size="small" /><Text size="small" color="color.text.subtle">Checking the 8D steps and earlier SCARs. About 15 seconds.</Text></Inline>;
      case 'error':
        return (
          <SectionMessage appearance="error" title={scar.error?.quota ? 'AI usage limit reached' : 'The review stopped'}>
            <Stack space="space.100">
              <Text>{scar.error?.message || 'Something went wrong while reviewing the reply.'}</Text>
              <Inline><Button appearance="primary" onClick={() => run('reviewAgain')} isDisabled={busy}>Review again</Button></Inline>
            </Stack>
          </SectionMessage>
        );
      case 'needs_more':
        return review ? (
          <Stack space="space.150">
            <Inline><Button appearance="primary" onClick={() => setModal('send')} isDisabled={busy || !asked.length}>Send to supplier</Button></Inline>
            {answeredNotes}
            {steps(true)}
            <Inline space="space.100" shouldWrap rowSpace="space.100">
              <Button appearance="subtle" onClick={() => setModal('accept')} isDisabled={busy}>Accept anyway</Button>
              <Button appearance="subtle" onClick={() => run('reviewAgain')} isDisabled={busy}>Review again</Button>
            </Inline>
          </Stack>
        ) : null;
      case 'ready':
        return review ? (
          <Stack space="space.150">
            <Inline><Button appearance="primary" onClick={() => setModal('accept')} isDisabled={busy}>Accept response</Button></Inline>
            {answeredNotes}
            {steps(false)}
            {summaryLine}
          </Stack>
        ) : null;
      case 'waiting_for_rest':
        return review ? (
          <Stack space="space.150">
            <Inline><Button appearance="primary" onClick={openReply} isDisabled={busy}>Add a reply</Button></Inline>
            {steps(false)}
            {summaryLine}
          </Stack>
        ) : null;
      case 'awaiting_reply':
        return (
          <Stack space="space.150">
            {scar.lastSentAt
              ? <Text size="small" color="color.text.subtle">Questions sent {fmtWhen(scar.lastSentAt)}</Text>
              : scar.checklistSentAt ? <Text size="small" color="color.text.subtle">8D checklist sent {fmtDate(scar.checklistSentAt)}</Text> : null}
            <Text size="small">Email and portal replies are reviewed automatically. Add any reply that came to you directly.</Text>
            <Inline><Button appearance="primary" onClick={openReply} isDisabled={busy}>Add a reply</Button></Inline>
          </Stack>
        );
      case 'watching':
        return (
          <Stack space="space.150">
            {scar.part
              ? <Text size="small">A new SCAR for part {scar.part} from this supplier is flagged here as a repeat.</Text>
              : <SectionMessage appearance="warning" title="No part number"><Text>Add it so repeats can be matched.</Text></SectionMessage>}
            <Inline><Button onClick={() => { setPart(scar.part || ''); setModal('part'); }} isDisabled={busy}>{scar.part ? 'Edit part number' : 'Add part number'}</Button></Inline>
          </Stack>
        );
      case 'repeat_found':
        return scar.repeat ? (
          <Stack space="space.150">
            <Text size="small"><Link href={`/browse/${scar.repeat.key}`}>{scar.repeat.key}</Link> was raised on {fmtDate(scar.repeat.date)} for the same supplier and part. Ask {to} why the fix didn't hold.</Text>
            <Inline space="space.100" shouldWrap rowSpace="space.100">
              <Button appearance="primary" onClick={() => setModal('repeat')} isDisabled={busy}>Reopen and send</Button>
              <Button appearance="subtle" onClick={() => run('dismissRepeat')} isDisabled={busy}>Not the same problem</Button>
            </Inline>
          </Stack>
        ) : null;
      case 'watch_ended':
        return (
          <Stack space="space.150">
            <Inline><Button appearance="primary" onClick={() => setModal('close')} isDisabled={busy}>Close as effective</Button></Inline>
          </Stack>
        );
      default:
        return scar.closedAt ? <Text size="small" color="color.text.subtle">Closed {fmtDate(scar.closedAt)}</Text> : null;
    }
  };

  return (
    <Stack space="space.150">
      <TourCard tour={tour} />
      <Spot tour={tour} id="status">
        <Stack space="space.100">
          <Inline spread="space-between" alignBlock="center">
            <StateLozenge label={view.lozenge?.label} type={view.lozenge?.type} isBold />
            <Button appearance="subtle" spacing="compact" onClick={tour.start}>Take the tour</Button>
          </Inline>
          <Text weight="medium">{view.headline}</Text>
          {meta ? <Text size="small" color="color.text.subtle">{meta}</Text> : null}
          <ProgressTracker items={view.journey} label="SCAR progress" spacing="cosy" animated={false} />
          {scar.repeatOf ? <Text size="small" color="color.text.danger">Repeat of <Link href={`/browse/${scar.repeatOf}`}>{scar.repeatOf}</Link>: same supplier and part, during its watch.</Text> : null}
        </Stack>
      </Spot>

      {notice ? <SectionMessage appearance={notice.appearance}><Text>{notice.text}</Text></SectionMessage> : null}

      {scar.newReplyAfterDecision ? (
        <SectionMessage appearance="warning" title="New reply after your decision">
          <Stack space="space.100">
            <Text>{to} wrote again on {fmtDate(scar.newReplyAfterDecision.at)}.</Text>
            <Inline><Button onClick={() => run('reviewAgain')} isDisabled={busy}>Review it</Button></Inline>
          </Stack>
        </SectionMessage>
      ) : null}

      <Spot tour={tour} id="work">{work()}</Spot>
      {hasHistory ? <Spot tour={tour} id="history"><History items={view.history} supplier={scar.supplierName} /></Spot> : null}
      {review && ['needs_more', 'ready', 'waiting_for_rest'].includes(scar.state) ? <Footer review={review} /> : null}

      {modal === 'send' ? (
        <Confirm title={`Send ${plural(asked.length, 'question')} to ${to}`} confirmLabel="Send" busy={busy} isDisabled={!draft.trim()} width="large" onClose={() => setModal(null)} onConfirm={() => run('sendQuestions', { text: draft, includedIds: asked.map((f) => f.id) }, (r) => ({ appearance: 'success', text: `Sent to ${to}.${r?.moved ? ` Status: ${r.moved}.` : ''}` }))}>
          <Label labelFor="draft">Message</Label>
          <TextArea id="draft" value={draft} minimumRows={16} resize="vertical" onChange={(e) => { setDraft(e.target.value); setEdited(true); }} />
          <HelperMessage>Posted as a public comment from you. Jira Service Management emails it to {to}.</HelperMessage>
        </Confirm>
      ) : null}

      {modal === 'accept' ? (
        <Confirm title="Accept this response" confirmLabel="Accept and start watch" busy={busy} onClose={() => setModal(null)} onConfirm={() => run('acceptResponse', { watchDays, part, note })}>
          <Stack space="space.150">
            {asked.length && scar.state === 'needs_more' ? <SectionMessage appearance="warning"><Text>{plural(asked.length, 'question')} still open.</Text></SectionMessage> : null}
            <Inline space="space.200" shouldWrap>
              <Box>
                <Label labelFor="days">Watch for repeats (days)</Label>
                <Textfield id="days" type="number" width={120} value={watchDays} onChange={(e) => setWatchDays(e.target.value)} />
              </Box>
              <Box>
                <Label labelFor="part2">Part number</Label>
                <Textfield id="part2" value={part} onChange={(e) => setPart(e.target.value)} />
              </Box>
            </Inline>
            <Box>
              <Label labelFor="note">Note to {to}</Label>
              <TextArea id="note" value={note} minimumRows={7} onChange={(e) => setNote(e.target.value)} />
              <HelperMessage>Leave empty to send nothing.</HelperMessage>
            </Box>
          </Stack>
        </Confirm>
      ) : null}

      {modal === 'part' ? (
        <Confirm title="Part number" confirmLabel="Save" busy={busy} isDisabled={part.trim() === (scar.part || '')} onClose={() => setModal(null)} onConfirm={() => run('updateDetails', { part }, () => ({ appearance: 'success', text: 'Part number saved.' }))}>
          <Label labelFor="part">Part number to watch</Label>
          <Textfield id="part" value={part} onChange={(e) => setPart(e.target.value)} />
        </Confirm>
      ) : null}

      {modal === 'close' ? (
        <Confirm title="Close as effective?" confirmLabel="Close as effective" busy={busy} onClose={() => setModal(null)} onConfirm={() => run('closeEffective')}>
          <Text>This resolves the request and adds an internal note.</Text>
        </Confirm>
      ) : null}

      {modal === 'repeat' ? (
        <Confirm title={`Reopen and write to ${to}`} confirmLabel="Send" busy={busy} isDisabled={!draft.trim()} width="large" onClose={() => setModal(null)} onConfirm={() => run('sendRepeatNotice', { text: draft }, () => ({ appearance: 'success', text: 'Sent. The SCAR is open again.' }))}>
          <Label labelFor="repeat">Message</Label>
          <TextArea id="repeat" value={draft} minimumRows={10} onChange={(e) => { setDraft(e.target.value); setEdited(true); }} />
          <HelperMessage>Posted as a public comment from you. Jira Service Management emails it to {to}.</HelperMessage>
        </Confirm>
      ) : null}

      {modal === 'paste' ? (
        <Confirm title="Add a supplier reply" confirmLabel="Add and review" busy={busy} isDisabled={pasted.trim().length < 20} width="large" onClose={() => setModal(null)} onConfirm={() => run('addExternalReply', { text: pasted }, () => { setPasted(''); return { appearance: 'info', text: 'Reply added. Reviewing now.' }; })}>
          <Stack space="space.100">
            <Inline space="space.100" shouldWrap rowSpace="space.100">
              {pdfs.map((f) => <Button key={f.id} iconBefore="attachment" onClick={() => usePdf(f)} isDisabled={busy}>{`Read ${f.filename}`}</Button>)}
              {view.exampleReply ? <Button onClick={insertExample} isDisabled={busy}>Insert example reply</Button> : null}
            </Inline>
            {pdfNote ? <SectionMessage appearance={pdfNote.appearance}><Text>{pdfNote.text}</Text></SectionMessage> : null}
            <Box>
              <Label labelFor="reply">Supplier's reply</Label>
              <TextArea id="reply" value={pasted} minimumRows={14} onChange={(e) => setPasted(e.target.value)} placeholder="Paste the email or 8D text, or attach the 8D to this request as a PDF" />
              <HelperMessage>Saved as an internal comment. The supplier isn't notified.</HelperMessage>
            </Box>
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
