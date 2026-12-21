// Rules engine: turns a quote-verified extraction into findings. Deterministic; every rule cites a public source.
// Rule catalogue and evidence: research/voices-and-rules.md §4.

const SRC = {
  EATON: { short: 'Eaton supplier manual', label: 'Eaton Global Supplier Excellence Manual: initial containment within 24 hours', url: 'https://www.eaton.com/content/dam/eaton/support/selling-to-eaton/files/supplier-excellence-manual/eaton-global-supplier-excellence-manual.pdf' },
  EOS_D3: { short: 'EOS 8D requirements §3.3', label: 'EOS Supplier 8D Requirements §3.3: containment scope, quantities and clean point', url: 'https://www.eos.info/06_corporate-and-hr/corporate/corporate_related_pdf/gtc/sqe_supplier_8d_guideline_en.pdf' },
  EOS_D4: { short: 'EOS 8D requirements §3.4', label: 'EOS Supplier 8D Requirements §3.4: occurrence and escape causes, confirmed with evidence', url: 'https://www.eos.info/06_corporate-and-hr/corporate/corporate_related_pdf/gtc/sqe_supplier_8d_guideline_en.pdf' },
  EOS_D5: { short: 'EOS 8D requirements §3.5', label: 'EOS Supplier 8D Requirements §3.5: inspection or training is not a permanent action', url: 'https://www.eos.info/06_corporate-and-hr/corporate/corporate_related_pdf/gtc/sqe_supplier_8d_guideline_en.pdf' },
  EOS_D7: { short: 'EOS 8D requirements §3.7', label: 'EOS Supplier 8D Requirements §3.7: read-across to similar products and processes', url: 'https://www.eos.info/06_corporate-and-hr/corporate/corporate_related_pdf/gtc/sqe_supplier_8d_guideline_en.pdf' },
  EOS_D8: { short: 'EOS 8D requirements §3.8', label: 'EOS Supplier 8D Requirements §3.8: effectiveness needs data, not "no further complaints"', url: 'https://www.eos.info/06_corporate-and-hr/corporate/corporate_related_pdf/gtc/sqe_supplier_8d_guideline_en.pdf' },
  BSH: { short: 'BSH 8D guide for suppliers', label: 'BSH 8D problem solving for suppliers: root cause for occurrence and non-detection', url: 'https://media3.bsh-group.com/Documents/25319795_Overview_ProblemSolving_with_8D_EN-v1.pdf' },
  MAHLE: { short: 'MAHLE 8D manual', label: 'MAHLE 8D process manual: owner and date for every action; training is not a process fix', url: 'https://www.mahle.com/media/global/purchasing/supplier-portal/8d-e-learning/manual_8d-process_en-ex.pdf' },
  OSHKOSH: { short: 'Oshkosh 8D training', label: 'Oshkosh 8D training: operator error is not an acceptable root cause; do not restate the problem', url: 'https://osn.oshkoshcorp.com/-/media/OSN/supplier-resources/Training/SQ-Core-Tools/8D-Corrective-Action/8DCorrectiveActionTrainingpdf-1.pdf' },
  VESTAS: { short: 'Vestas 8D supplier guideline', label: 'Vestas 8D supplier guideline: update PFMEA, control plan and work instructions', url: 'https://www.vestas.com/content/dam/vestas-com/global/en/about/partnering/documents/8D%20supplier%20guideline.pdf.coredownload.inline.pdf' },
  FDA_ADEPT: { short: 'FDA warning letter, 2024', label: 'FDA warning letter (Adept Medical, 2024): no adverse events is not assurance', url: 'https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/adept-medical-ltd-692226-10112024' },
  HISTORY: { short: 'Earlier SCARs from this supplier', label: "This supplier's earlier SCARs in this project", url: '' },
  ROUND: { short: 'Your previous questions', label: 'Questions sent in the previous round', url: '' },
};

export const RULES = {
  C1: { group: 'containment', kind: 'missing', title: 'No containment', source: SRC.EATON },
  C2: { group: 'containment', kind: 'weak', title: "Containment doesn't cover all stock", source: SRC.EOS_D3 },
  C3: { group: 'containment', kind: 'missing', title: 'No containment results', source: SRC.EOS_D3 },
  Q6: { group: 'containment', kind: 'weak', title: 'Called isolated without data', source: SRC.FDA_ADEPT },
  C4: { group: 'cause', kind: 'missing', title: 'No root cause', source: SRC.BSH },
  Q1: { group: 'cause', kind: 'weak', title: 'Root cause is operator error', source: SRC.OSHKOSH },
  Q2: { group: 'cause', kind: 'weak', title: 'Root cause restates the problem', source: SRC.OSHKOSH },
  Q3: { group: 'cause', kind: 'weak', title: 'Root cause not confirmed', source: SRC.EOS_D4 },
  C5: { group: 'cause', kind: 'missing', title: 'No escape cause', source: SRC.EOS_D4 },
  C6: { group: 'action', kind: 'missing', title: 'No permanent action', source: SRC.MAHLE },
  Q4: { group: 'action', kind: 'weak', title: 'Training is the only fix', source: SRC.MAHLE },
  Q5: { group: 'action', kind: 'weak', title: 'Extra inspection is the only fix', source: SRC.EOS_D5 },
  C7: { group: 'action', kind: 'missing', title: 'Actions without owner or date', source: SRC.MAHLE },
  C8: { group: 'proof', kind: 'missing', title: 'No effectiveness check', source: SRC.EOS_D8 },
  C11: { group: 'proof', kind: 'missing', title: 'Evidence mentioned but not attached', source: SRC.EOS_D4 },
  C9: { group: 'prevent', kind: 'missing', title: 'No document updates', source: SRC.VESTAS },
  C10: { group: 'prevent', kind: 'missing', title: 'No check of similar parts', source: SRC.EOS_D7 },
  H1: { group: 'history', kind: 'history', title: 'Same root cause as {key}', source: SRC.HISTORY },
  H2: { group: 'history', kind: 'history', title: 'Same fix as {key}', source: SRC.HISTORY },
  P1: { group: 'followup', kind: 'followup', title: 'Earlier question not answered', source: SRC.ROUND },
  P2: { group: 'followup', kind: 'missing', title: 'No date for what is still to come', source: SRC.ROUND },
};

export const GROUP_ORDER = ['history', 'containment', 'cause', 'action', 'proof', 'prevent', 'followup'];
export const GROUP_LABEL = { history: 'History', containment: 'Containment (D3)', cause: 'Root cause (D4)', action: 'Corrective action (D5)', proof: 'Proof (D6)', prevent: 'Prevention (D7)', followup: 'Follow-up' };

const LOCATION_WORDS = { supplier_stock: 'stock and work in progress at your site', in_transit: 'parts in transit to us', customer_stock: 'parts already at our site' };
const ELEMENT_WORDS = { containment: 'containment', root_cause: 'root cause analysis', corrective_action: 'corrective actions', effectiveness: 'effectiveness results', full_8d: 'full 8D report', other: 'remaining information' };
const TRAINING = new Set(['training', 'reminder_awareness']);
// Action types that change how the part is made or checked, rather than asking people to try harder.
const PROCESS_CHANGE = new Set(['error_proofing', 'process_change', 'design_change', 'supplier_change']);
const permanent = (a) => a.kind === 'corrective' || a.kind === 'preventive';
const FIX_WORDS = { error_proofing: 'error-proofed', process_change: 'process changed', design_change: 'design changed', supplier_change: 'source changed' };
const listText = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
// Shortens a quote for use inside a question. A final full stop is dropped because the question adds its own.
const short = (s, n = 140) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > n * 0.6 ? cut.slice(0, space) : cut).replace(/[,;:]$/, '').trimEnd()}…`;
};
const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

// A promise paced by production has its own schedule even without a calendar date: "peel-test results for the next
// 10 lots will be sent with each delivery". Asking for a date there would be pedantic, so it is not an undated promise.
const PACED = /\b(?:next|following|coming|first|each|every)\s+(?:\d+\s+|few\s+|several\s+)?(?:production\s+)?(?:lots?|batch(?:es)?|deliver(?:y|ies)|shipments?|consignments?|orders?|runs?)\b|\bwith\s+(?:each|every|the|our|all|future)\s+(?:\w+\s+)?(?:deliver(?:y|ies)|shipments?|lots?|batch(?:es)?|consignments?)\b|\bper\s+(?:lot|batch|delivery|shipment)\b/i;
export const pacedBy = (quote) => (String(quote || '').match(PACED) || [])[0] || '';

/**
 * @param data verified extraction (see extract.js verifyQuotes)
 * @param ctx { attachments: [{filename, created}], attachmentsUnknown, firstReplyAt, previousQuestions: [{id, rule, question}], history: [...] }
 * @returns { findings, verdict, pending, counts }
 */
export function applyRules(data, ctx = {}) {
  const findings = [];
  const add = (rule, fields) => {
    const def = RULES[rule];
    findings.push({
      id: fields.id || rule,
      rule,
      group: def.group,
      kind: def.kind,
      title: (fields.title || def.title).replace('{key}', fields.key || ''),
      quote: fields.quote || '',
      earlier: fields.earlier || null,
      question: fields.question,
      source: def.source,
      include: fields.include !== false,
      pending: fields.pending || null,
      resolved: fields.resolved || null,
      askedBefore: false,
    });
  };

  const promisedFor = (...elements) => (data.promised || []).find((p) => elements.includes(p.element) || p.element === 'full_8d');
  const pendingOr = (rule, elements, fields) => {
    const p = promisedFor(...elements);
    if (p) add(rule, { ...fields, include: false, pending: { date: p.date, when: p.date ? '' : pacedBy(p.quote), quote: p.quote } });
    else add(rule, fields);
  };

  const c = data.containment || {};
  const causes = data.root_causes || [];
  const actions = data.actions || [];
  const perm = actions.filter(permanent);

  // --- Containment (D3)
  if (!c.present) {
    pendingOr('C1', ['containment'], { question: 'What have you done to stop more suspect parts reaching us? Please list the containment actions and when they started.' });
  } else {
    const missing = Object.keys(LOCATION_WORDS).filter((k) => !c[k]?.covered);
    if (missing.length) {
      add('C2', {
        quote: c.quote,
        question: `Your containment (“${short(c.quote, 120)}”) doesn't mention ${listText(missing.map((k) => LOCATION_WORDS[k]))}. Please confirm what was checked at each of these locations and what you found.`,
      });
    }
    const gaps = [];
    if (!c.quantities?.present) gaps.push('how many parts were checked and how many were rejected');
    if (!c.clean_point?.present) gaps.push('the first certified-good lot or date (the clean point)');
    if (gaps.length) {
      const title = gaps.length === 2 ? undefined : !c.quantities?.present ? 'No containment quantities' : 'No clean point';
      add('C3', { quote: c.quote, title, question: `Please give the containment results: ${listText(gaps)}.` });
    }
  }
  if (data.isolated_claim?.present) {
    add('Q6', { quote: data.isolated_claim.quote, question: `You call this isolated (“${short(data.isolated_claim.quote, 100)}”). What data shows that other lots and shipments are not affected?` });
  }

  // --- Root cause (D4)
  const occurrence = causes.filter((x) => x.type === 'occurrence');
  const escape = causes.filter((x) => x.type === 'escape');
  if (!occurrence.length) {
    pendingOr('C4', ['root_cause'], { question: 'What caused the defect to be made? Please give the root cause and the evidence that confirms it.' });
  } else {
    const human = occurrence.find((x) => x.category === 'human_error') || escape.find((x) => x.category === 'human_error');
    if (human) {
      add('Q1', { quote: human.quote, question: `You state “${short(human.quote, 120)}”. Which step in the process allowed this to happen without being noticed, and what will change in that step so it can't happen again?` });
    }
    const restated = occurrence.find((x) => x.restates_problem);
    if (restated) {
      add('Q2', { quote: restated.quote, question: `“${short(restated.quote, 120)}” describes the defect rather than its cause. Why did it happen? If your cause is right, what else should be true (which machine, shift, lot or date is affected)?` });
    }
    const unconfirmed = occurrence.find((x) => x.verification !== 'verified_with_evidence' && !x.restates_problem && x.category !== 'human_error');
    if (unconfirmed) {
      const hyp = unconfirmed.verification === 'hypothesis';
      add('Q3', {
        quote: unconfirmed.quote,
        question: hyp
          ? `“${short(unconfirmed.quote, 120)}” reads as a likely cause rather than a confirmed one. How will you confirm it, for example by reproducing the defect or turning it on and off?`
          : `How was the root cause (“${short(unconfirmed.quote, 100)}”) confirmed? Please share the test, data or trial that shows it.`,
      });
    }
  }
  if (!escape.length) {
    pendingOr('C5', ['root_cause'], { question: 'Why did your inspection or testing not catch this before shipping? Where in your control plan should it have been detected?' });
  }

  // --- Corrective action (D5)
  if (!perm.length) {
    pendingOr('C6', ['corrective_action'], { question: 'What permanent corrective action will remove the root cause, and when will it be in place?' });
  } else {
    const types = new Set(perm.map((a) => a.type));
    const allTraining = [...types].every((t) => TRAINING.has(t));
    const inspectionOnly = !allTraining && [...types].every((t) => TRAINING.has(t) || t === 'inspection_sorting');
    // While the supplier has promised the corrective actions for later, what they did so far is interim:
    // judging its kind now would be premature, so these wait as pending instead of becoming questions.
    if (allTraining) {
      const a = perm[0];
      pendingOr('Q4', ['corrective_action'], { quote: a.quote, question: `The permanent action relies on training or reminders (“${short(a.quote, 100)}”). What will change in the process itself, such as error-proofing, a fixture or a changed setting, so that a new operator can't repeat this?` });
    } else if (inspectionOnly) {
      const a = perm.find((x) => x.type === 'inspection_sorting');
      pendingOr('Q5', ['corrective_action'], { quote: a.quote, question: `The permanent action is added inspection (“${short(a.quote, 100)}”). What will remove the cause itself, so inspection isn't the only safeguard?` });
    }
    // Document updates are checked by C9 (which documents, which revision), not here: "we update the control plan
    // (rev K)" names its result, and asking who owns it would be pedantic.
    const loose = perm.filter((a) => a.type !== 'document_update' && a.status !== 'done' && (!a.owner_quote || !a.due_date));
    if (loose.length) {
      add('C7', {
        quote: loose[0].quote,
        question: `Who owns each action, and by when will it be done? This is missing for: ${loose.slice(0, 4).map((a) => `“${short(a.quote, 70)}”`).join('; ')}.`,
      });
    }
  }

  // --- Proof (D6)
  const e = data.effectiveness || {};
  if (!e.present && !(e.method === 'statement_only' && e.quote)) {
    pendingOr('C8', ['effectiveness', 'corrective_action'], { question: 'How will you show that the actions work? For example, inspection results for the first lots after the change, or a defined monitoring period with a target.' });
  } else if (e.method === 'statement_only') {
    add('C8', { quote: e.quote, title: 'Effectiveness is only a statement', question: `“${short(e.quote, 110)}” is a statement rather than evidence. What data will show the fix works, and over which lots or period?` });
  }
  const evidence = data.evidence_mentioned || [];
  // ctx.attachmentsUnknown: text checked outside a request (Rovo), where attachments can't be seen.
  if (evidence.length && !ctx.attachmentsUnknown) {
    const since = ctx.firstReplyAt ? Date.parse(ctx.firstReplyAt) - 5 * 60 * 1000 : 0;
    const attached = (ctx.attachments || []).filter((a) => Date.parse(a.created) >= since);
    if (!attached.length) {
      const ev = evidence[0];
      add('C11', { quote: ev.quote, question: `You mention ${short(ev.what, 80)} (“${short(ev.quote, 90)}”), but nothing was attached. Please send it.` });
    }
  }

  // --- Prevention (D7)
  if (!(data.document_updates || []).length) {
    pendingOr('C9', ['corrective_action'], { question: 'Which documents change as a result, such as the PFMEA, control plan or work instruction? Please share the new revision.' });
  }
  if (!data.read_across?.present) {
    pendingOr('C10', ['corrective_action'], { question: 'Have you checked other part numbers or lines that use the same process? What did you find?' });
  }

  // --- History (H1, H2): one finding per kind, listing every earlier SCAR that matches (most recent first).
  // Matches come from the model (quote-verified against the stored history) or from deterministic repeats:
  // operator error named again, or training again as the only permanent fix.
  const history = ctx.history || [];
  const byKey = Object.fromEntries(history.map((h) => [h.key, h]));
  const matches = { same_root_cause: new Map(), same_fix: new Map() };
  for (const m of data.history_matches || []) {
    const h = byKey[m.scar_key];
    if (h && matches[m.kind] && !matches[m.kind].has(h.key)) matches[m.kind].set(h.key, { h, earlierQuote: m.earlier_quote, currentQuote: m.current_quote, human: false });
  }
  const currentHuman = causes.find((x) => x.category === 'human_error');
  const currentAllTraining = perm.length > 0 && perm.every((a) => TRAINING.has(a.type));
  for (const h of history) {
    const prior = (h.rootCauses || []).find((x) => x.category === 'human_error');
    if (currentHuman && prior) {
      const m = matches.same_root_cause.get(h.key);
      // Operator error both times: say so plainly, whether the model or this rule found the match.
      if (m) m.human = true;
      else matches.same_root_cause.set(h.key, { h, earlierQuote: prior.quote, currentQuote: currentHuman.quote, human: true });
    }
    const priorPerm = (h.actions || []).filter(permanent);
    if (currentAllTraining && priorPerm.length && priorPerm.every((a) => TRAINING.has(a.type)) && !matches.same_fix.has(h.key)) {
      matches.same_fix.set(h.key, { h, earlierQuote: priorPerm[0].quote, currentQuote: perm[0].quote, human: false });
    }
  }
  // H2 asks "what will change in the process this time?". A reply that also changes the process in a way the earlier
  // SCAR did not (error-proofing, or a process, design or supplier change) has answered it, even if it keeps the
  // retraining from before as an extra step. Without this, an updated 8D that adds an interlock would still be asked.
  const changesProcess = perm.filter((a) => PROCESS_CHANGE.has(a.type));
  for (const [key, m] of [...matches.same_fix]) {
    const before = new Set((m.h.actions || []).map((a) => a.type));
    if (changesProcess.some((a) => !before.has(a.type))) matches.same_fix.delete(key);
  }
  const byDate = (a, b) => String(b.h.created).localeCompare(String(a.h.created));
  const keysText = (list) => listText(list.map((m) => `${m.h.key} (${fmtDate(m.h.created)})`));
  // Every earlier answer, newest first, so the panel can show them side by side with this reply.
  const earlierAll = (list) => list.map((m) => ({ key: m.h.key, quote: m.earlierQuote, date: m.h.created, outcome: m.h.outcome }));
  const causeList = [...matches.same_root_cause.values()].sort(byDate);
  if (causeList.length) {
    const top = causeList[0];
    const allHuman = causeList.every((m) => m.human);
    const times = causeList.length + 1;
    const nth = times === 2 ? 'second' : times === 3 ? 'third' : `${times}th`;
    // H1 asks "what is different this time?". A reply that no longer blames the operator and changes the process in a
    // way none of the matched SCARs did (an interlock where they only retrained) has answered it. The repeat stays on
    // the review as context, with the new fix quoted, but it is not asked again. Found in the golden journey's round 2.
    const fixedBefore = new Set(causeList.flatMap((m) => (m.h.actions || []).filter(permanent).map((a) => a.type)));
    const newFix = currentHuman ? null : changesProcess.find((a) => !fixedBefore.has(a.type));
    const priorTraining = fixedBefore.size > 0 && [...fixedBefore].every((t) => TRAINING.has(t));
    add('H1', {
      id: 'H1',
      key: top.h.key,
      title: newFix
        ? `Repeat of ${causeList.length > 1 ? `${causeList.length} earlier SCARs` : top.h.key}, ${FIX_WORDS[newFix.type]} this time`
        : allHuman ? `Operator error for the ${nth} time` : causeList.length > 1 ? `Same root cause as ${causeList.length} earlier SCARs` : `Same root cause as ${top.h.key}`,
      quote: top.currentQuote,
      earlier: { key: top.h.key, quote: top.earlierQuote, date: top.h.created, outcome: top.h.outcome, others: causeList.slice(1).map((m) => m.h.key), all: earlierAll(causeList) },
      include: !newFix,
      resolved: newFix ? { quote: newFix.quote, type: newFix.type, priorFix: priorTraining ? 'retraining' : '' } : null,
      question: allHuman
        ? `This is the ${nth} time operator error has been given as the root cause for your parts: ${keysText(causeList)}. What in the process keeps allowing it, and what will change there?`
        : `${keysText(causeList)} gave the same root cause (“${short(top.earlierQuote, 100)}”). What is different this time, and why will the new action hold when the last one did not?`,
    });
  }
  const fixList = [...matches.same_fix.values()].sort(byDate);
  if (fixList.length) {
    const top = fixList[0];
    const failed = fixList.filter((m) => m.h.cameBack);
    const training = currentAllTraining;
    add('H2', {
      id: 'H2',
      key: top.h.key,
      title: `${training ? 'Retraining' : 'Same fix'} again, as in ${top.h.key}${failed.length ? ", which didn't hold" : ''}`,
      quote: top.currentQuote,
      earlier: { key: top.h.key, quote: top.earlierQuote, date: top.h.created, outcome: top.h.outcome, others: fixList.slice(1).map((m) => m.h.key), all: earlierAll(fixList) },
      question: failed.length
        ? `${keysText(fixList)} ${fixList.length > 1 ? 'were' : 'was'} closed with the same kind of fix (“${short(top.earlierQuote, 90)}”), and the problem came back. What will change in the process this time?`
        : `${keysText(fixList)} relied on the same kind of fix (“${short(top.earlierQuote, 90)}”). Why will it work better this time?`,
    });
  }

  // A history finding asks the stronger version of the same question, so drop the plain one it covers:
  // "operator error for the third time" covers "root cause is operator error", "retraining again" covers
  // "training is the only fix".
  const h1 = findings.find((f) => f.rule === 'H1');
  const h2 = findings.find((f) => f.rule === 'H2');
  const covered = new Set([...(h1 && causeList.every((m) => m.human) ? ['Q1'] : []), ...(h2 && currentAllTraining ? ['Q4'] : [])]);
  for (let i = findings.length - 1; i >= 0; i -= 1) if (covered.has(findings[i].rule)) findings.splice(i, 1);

  // --- Follow-up on the previous round
  const firing = new Set(findings.filter((f) => f.include).map((f) => f.rule));
  for (const pq of ctx.previousQuestions || []) {
    const status = (data.previous_questions || []).find((p) => p.id === pq.id)?.status || 'not_answered';
    if (status === 'answered') continue;
    if (firing.has(pq.rule)) {
      findings.filter((f) => f.rule === pq.rule).forEach((f) => { f.askedBefore = true; });
    } else if (status === 'not_answered' && !['H1', 'H2'].includes(pq.rule)) {
      add('P1', { id: `P1-${pq.id}`, question: `We asked: “${short(pq.question, 160)}” We couldn't find an answer in your reply. Please address it.` });
    }
  }
  // An undated promise is covered when the supplier dated the full 8D (everything comes with it).
  const full8dDated = (data.promised || []).some((p) => p.element === 'full_8d' && p.date);
  const undated = full8dDated ? [] : (data.promised || []).filter((p) => !p.date && !pacedBy(p.quote));
  if (undated.length) {
    add('P2', { quote: undated[0].quote, question: `When will you send the ${listText([...new Set(undated.map((p) => ELEMENT_WORDS[p.element] || 'rest'))])}? Please give a date.` });
  }

  findings.sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
  const asked = findings.filter((f) => f.include);
  const pending = findings.filter((f) => f.pending);
  let verdict = 'ready';
  if (!data.is_corrective_action_response) verdict = 'acknowledged';
  else if (asked.length) verdict = 'needs_more';
  else if (pending.length) verdict = 'waiting_for_rest';
  return {
    findings,
    verdict,
    pending: pending.map((f) => ({ rule: f.rule, date: f.pending.date, when: f.pending.when || '', quote: f.pending.quote })),
    counts: { asked: asked.length, weak: asked.filter((f) => f.kind === 'weak').length, missing: asked.filter((f) => f.kind === 'missing').length, history: asked.filter((f) => f.kind === 'history').length },
  };
}

/** The checklist sent on day one, and shown on the portal. Same rules, plain words. */
export const CHECKLIST = [
  { id: 'containment', label: 'Containment', text: 'Containment: what you did to protect us, covering stock at your site, parts in transit and parts at our site, with counts and the first good lot (clean point).' },
  { id: 'cause', label: 'Root cause and escape cause', text: 'Root cause: why the defect was made and why it was not caught before shipping, and how you confirmed each cause.' },
  { id: 'action', label: 'Permanent corrective actions', text: 'Permanent corrective actions that change the process (not only training or extra inspection), each with an owner and a date.' },
  { id: 'proof', label: 'Proof that the actions work', text: 'How you will show the actions work, and the evidence you mention (photos, data, reports) attached.' },
  { id: 'prevent', label: 'Documents and similar parts', text: 'Documents updated (PFMEA, control plan, work instructions) and other parts or lines checked for the same risk.' },
];

/** Which checklist sections the latest review considers complete (no open finding in that group). */
export function checklistStatus(findings) {
  const open = new Set((findings || []).filter((f) => f.include || f.pending).map((f) => f.group));
  return CHECKLIST.map((c) => ({ ...c, done: !open.has(c.id) }));
}
