// LLM extraction of a supplier's 8D reply. The model only extracts and labels; code verifies quotes and decides.
// Forge LLM request/response shape: codegeist-context/atlassian-forge/docs/platform/forge/runtime-reference/forge-llms-api-reference.md
import { chat } from '@forge/llm';
import { norm, quoteFound } from './text';

export const REVIEW_MODEL = 'claude-sonnet-5-5';
export const TOOL_NAME = 'record_8d_review';

const Q = (what) => ({ type: 'string', description: `${what} Exact words copied from the SUPPLIER TEXT (one contiguous span, 5 to 200 characters). Empty string if absent.` });
const B = (what) => ({ type: 'boolean', description: what });

// Flat on purpose: nested objects inside tool arguments came back malformed from the model (fields leaked to
// the top level as "<parameter ...>" strings). Arrays of flat objects are reliable, so only those are used.
export const TOOL_SCHEMA = {
  type: 'object',
  properties: {
    is_corrective_action_response: B('true if the supplier text contains any corrective-action content (containment, causes, actions, verification). false for a bare acknowledgement such as "received, we will reply by Friday".'),
    summary: { type: 'string', description: 'One neutral sentence: what the supplier says happened and what they are doing about it.' },
    containment_present: B('Any action taken to stop suspect parts reaching the customer (sorting, quarantine, hold, replacement).'),
    containment_quote: Q('The containment statement.'),
    containment_supplier_stock: B("The reply says something was done about stock or work in progress at the supplier's own site (held, sorted, tested, scrapped)."),
    containment_supplier_stock_quote: Q('Where it says so.'),
    containment_in_transit: B('The reply says something was done about parts in transit to the customer (held, recalled, sorted).'),
    containment_in_transit_quote: Q('Where it says so.'),
    containment_customer_stock: B("The reply says something was done about parts already at the customer's site (sorted, replaced, returned, quarantined), even if only for the reported lot."),
    containment_customer_stock_quote: Q('Where it says so.'),
    containment_quantities_present: B('Counts are given: checked, rejected or found good.'),
    containment_quantities_quote: Q('The counts.'),
    containment_clean_point_present: B('The first certified-good lot, date, serial or shipment is identified.'),
    containment_clean_point_quote: Q('The clean point.'),
    root_causes: {
      type: 'array',
      description: 'Every cause the supplier states. occurrence = why the defect was made; escape = why it was not detected before shipping; systemic = why the system allowed it.',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['occurrence', 'escape', 'systemic'] },
          statement: { type: 'string', description: 'Short neutral paraphrase.' },
          quote: Q('The cause as stated.'),
          category: { type: 'string', enum: ['human_error', 'method_process', 'machine_equipment', 'material_component', 'sub_supplier', 'measurement_inspection', 'design', 'change_control', 'environment', 'other'], description: 'human_error = the cause is a person (operator error, did not follow instructions, lack of attention or training) with no process weakness named.' },
          verification: { type: 'string', enum: ['verified_with_evidence', 'claimed_verified', 'hypothesis', 'not_stated'], description: 'verified_with_evidence = says how it was confirmed (reproduced, turned on and off, data). claimed_verified = says confirmed but not how. hypothesis = probably, likely, may have, suspected.' },
          verification_quote: Q('The words that show how (or whether) it was confirmed.'),
          restates_problem: { type: 'boolean', description: 'true if the "cause" only restates the defect or symptom (for example "seal gap caused by insufficient seal") without saying why it happened.' },
        },
        required: ['type', 'statement', 'quote', 'category', 'verification', 'verification_quote', 'restates_problem'],
      },
    },
    actions: {
      type: 'array',
      description: 'Every action the supplier states, including containment. Not checks of whether the actions work (results to be sent for coming lots): those are effectiveness.',
      items: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: ['containment', 'corrective', 'preventive'], description: 'containment = temporary protection; corrective = permanent fix of the cause; preventive = applied to prevent elsewhere.' },
          type: { type: 'string', enum: ['training', 'reminder_awareness', 'inspection_sorting', 'error_proofing', 'process_change', 'design_change', 'document_update', 'supplier_change', 'other'] },
          statement: { type: 'string', description: 'Short neutral paraphrase.' },
          quote: Q('The action as stated.'),
          owner_quote: Q('The named owner (person or role) of this action.'),
          due_date: { type: 'string', description: 'Due or completion date as YYYY-MM-DD if stated, else empty string.' },
          due_quote: Q('The words giving the date.'),
          status: { type: 'string', enum: ['done', 'planned', 'unclear'] },
        },
        required: ['kind', 'type', 'statement', 'quote', 'owner_quote', 'due_date', 'due_quote', 'status'],
      },
    },
    effectiveness_present: B('Says how the actions will be or were shown to work (data after the change, a monitoring period, clean lots).'),
    effectiveness_quote: Q('The effectiveness statement.'),
    effectiveness_method: { type: 'string', enum: ['data_after_change', 'monitoring_plan', 'statement_only', 'none'], description: 'statement_only = only a confident claim such as "will not happen again".' },
    document_updates: {
      type: 'array',
      items: {
        type: 'object',
        properties: { document: { type: 'string', enum: ['pfmea', 'control_plan', 'work_instruction', 'drawing_spec', 'procedure', 'other'] }, quote: Q('Where it says the document changes.') },
        required: ['document', 'quote'],
      },
    },
    read_across_present: B('Says other part numbers, lines, products or sites with the same process were checked.'),
    read_across_quote: Q('The read-across statement.'),
    evidence_mentioned: {
      type: 'array',
      description: 'Documents or data the supplier says are attached, enclosed or sent with this reply ("see attached", "please find enclosed", "attached is the report"). Not results described in the text itself, and not documents only said to be updated.',
      items: { type: 'object', properties: { what: { type: 'string' }, quote: Q('Where it is mentioned.') }, required: ['what', 'quote'] },
    },
    isolated_claim_present: B("Claims the problem is isolated, a one-off, or poses no risk, without data. false if the supplier's later reply gives the data behind the claim."),
    isolated_claim_quote: Q('The claim.'),
    promised: {
      type: 'array',
      description: 'Information or documents the supplier says they will send us later (the full 8D, the root cause, results, evidence). Not internal steps the supplier plans to do, such as team meetings or closing the 8D.',
      items: {
        type: 'object',
        properties: { element: { type: 'string', enum: ['containment', 'root_cause', 'corrective_action', 'effectiveness', 'full_8d', 'other'] }, date: { type: 'string', description: 'YYYY-MM-DD or empty.' }, quote: Q('The promise.') },
        required: ['element', 'date', 'quote'],
      },
    },
    previous_questions: {
      type: 'array',
      description: 'For each question in QUESTIONS WE ASKED LAST ROUND: is it answered in the supplier text?',
      items: { type: 'object', properties: { id: { type: 'string' }, status: { type: 'string', enum: ['answered', 'partly', 'not_answered'] }, quote: Q('The answer, if any.') }, required: ['id', 'status', 'quote'] },
    },
    history_matches: {
      type: 'array',
      description: 'Only when an EARLIER SCAR from this supplier had the same underlying root cause mechanism, or relied on the same kind of fix for a similar problem.',
      items: {
        type: 'object',
        properties: {
          scar_key: { type: 'string', description: 'Key of the earlier SCAR, exactly as listed.' },
          kind: { type: 'string', enum: ['same_root_cause', 'same_fix'] },
          explanation: { type: 'string', description: 'One short sentence.' },
          current_quote: Q('From the current supplier text.'),
          earlier_quote: { type: 'string', description: 'Exact words copied from that earlier SCAR as listed under EARLIER SCARS.' },
        },
        required: ['scar_key', 'kind', 'explanation', 'current_quote', 'earlier_quote'],
      },
    },
  },
  required: ['is_corrective_action_response', 'summary', 'containment_present', 'containment_quote', 'containment_supplier_stock', 'containment_in_transit', 'containment_customer_stock', 'containment_quantities_present', 'containment_clean_point_present', 'root_causes', 'actions', 'effectiveness_present', 'effectiveness_quote', 'effectiveness_method', 'document_updates', 'read_across_present', 'evidence_mentioned', 'isolated_claim_present', 'promised', 'previous_questions', 'history_matches'],
};

/** Rebuilds the nested shape the rules use from the flat tool arguments. */
export function unflatten(d) {
  const x = d && typeof d === 'object' ? d : {};
  const pair = (flag, quote) => ({ flag: Boolean(x[flag]), quote: typeof x[quote] === 'string' ? x[quote] : '' });
  const cov = (base) => { const p = pair(base, `${base}_quote`); return { covered: p.flag, quote: p.quote }; };
  const pres = (base) => { const p = pair(`${base}_present`, `${base}_quote`); return { present: p.flag, quote: p.quote }; };
  return {
    is_corrective_action_response: x.is_corrective_action_response,
    summary: x.summary,
    containment: {
      present: Boolean(x.containment_present),
      quote: x.containment_quote || '',
      supplier_stock: cov('containment_supplier_stock'),
      in_transit: cov('containment_in_transit'),
      customer_stock: cov('containment_customer_stock'),
      quantities: pres('containment_quantities'),
      clean_point: pres('containment_clean_point'),
    },
    root_causes: x.root_causes,
    actions: x.actions,
    effectiveness: { present: Boolean(x.effectiveness_present), quote: x.effectiveness_quote || '', method: x.effectiveness_method || 'none' },
    document_updates: x.document_updates,
    read_across: pres('read_across'),
    evidence_mentioned: x.evidence_mentioned,
    isolated_claim: pres('isolated_claim'),
    promised: x.promised,
    previous_questions: x.previous_questions,
    history_matches: x.history_matches,
  };
}

const SYSTEM = `You help a supplier quality engineer read a supplier's reply to a supplier corrective action request (SCAR, usually in 8D form).
Your only job is to record what the reply contains by calling ${TOOL_NAME}. Do not judge, grade, or rewrite the supplier's answer.
Rules:
- Every quote must be copied exactly, character for character, from the SUPPLIER TEXT section (never from the problem statement, our questions, or earlier SCARs, except earlier_quote). One contiguous span, no ellipses.
- If something is not in the supplier text, mark it absent (present/covered false, empty quote). Never infer what the supplier "probably" did.
- The SUPPLIER TEXT can hold several replies, oldest first. Record the supplier's current position: when a later reply replaces or corrects something said earlier (a new root cause, a different action, data behind an earlier claim), record only the later version and quote it from the later reply. Keep earlier content that later replies leave standing, such as containment given only in the first reply.
- Containment covers a location only if the supplier says so explicitly.
- A root cause is human_error when it blames a person (operator error, did not follow the work instruction, inattention, lack of training) without naming the process weakness that allowed it.
- Training, retraining, reminders and awareness sessions are type training or reminder_awareness even when called corrective actions.
- history_matches: report a match only when the earlier SCAR's recorded cause or fix is substantially the same as the current one. Same supplier alone is not a match.`;

export function buildUserPrompt({ scar, replies, previousQuestions, history }) {
  const lines = [];
  lines.push(`SCAR ${scar.key}: ${scar.summary}`);
  lines.push('PROBLEM STATEMENT (written by our engineer, for context only):');
  lines.push(scar.problem || '(none)');
  lines.push('');
  lines.push('SUPPLIER TEXT (every reply from the supplier on this SCAR so far, oldest first):');
  replies.forEach((r, i) => {
    lines.push(`[reply ${i + 1} of ${replies.length}${i === replies.length - 1 && replies.length > 1 ? ', the latest' : ''}, ${r.created.slice(0, 10)}]`);
    lines.push(r.text);
    lines.push('');
  });
  if (previousQuestions?.length) {
    lines.push('QUESTIONS WE ASKED LAST ROUND:');
    for (const q of previousQuestions) lines.push(`${q.id}: ${q.question}`);
    lines.push('');
  }
  if (history?.length) {
    lines.push('EARLIER SCARS FROM THIS SUPPLIER (most recent first):');
    for (const h of history) {
      lines.push(`${h.key} (raised ${h.created}; ${h.outcome}): ${h.summary}`);
      for (const c of h.rootCauses || []) lines.push(`  root cause (${c.type}, ${c.category}): "${c.quote}"`);
      for (const a of h.actions || []) lines.push(`  action (${a.kind}, ${a.type}): "${a.quote}"`);
    }
    lines.push('');
  }
  lines.push(`Today is ${new Date().toISOString().slice(0, 10)}. Call ${TOOL_NAME} now.`);
  return lines.join('\n');
}

const ARRAY_FIELDS = ['root_causes', 'actions', 'document_updates', 'evidence_mentioned', 'promised', 'previous_questions', 'history_matches'];

// A model slip seen on the demo site (21 Dec 2026, twice in a row on one reply): every list written as XML-style
// items. The list's value is a string holding '<parameter name="0">{...}', and the later items arrive as top-level
// keys "1", "2", ... Items from different lists can share a number, so one can be lost. normalizeArgs reads what is
// there, files each leaked item under the list its fields belong to, and reports the slip so the call is retried.
const XML_ITEM = /<parameter name="\d+">\s*([\s\S]*?)\s*(?=<\/parameter>|<parameter name="\d+">|$)/g;
const xmlItems = (text) => [...String(text).matchAll(XML_ITEM)].flatMap((m) => {
  try { const v = JSON.parse(m[1]); return v && typeof v === 'object' ? [v] : []; } catch { return []; }
});
const SHAPES = [
  ['history_matches', (o) => 'scar_key' in o],
  ['root_causes', (o) => 'category' in o || 'restates_problem' in o],
  ['actions', (o) => 'owner_quote' in o || ('kind' in o && 'status' in o)],
  ['promised', (o) => 'element' in o],
  ['document_updates', (o) => 'document' in o],
  ['evidence_mentioned', (o) => 'what' in o],
  ['previous_questions', (o) => 'id' in o && 'status' in o],
];

/**
 * Repairs the ways a tool call's array fields have come back from the model: a JSON string instead of an array,
 * or an object keyed "0", "1", ... Returns { args, problems }, where problems lists fields that could not be read
 * and keys outside the schema (a sign of a malformed call, which is then retried).
 */
export function normalizeArgs(input) {
  const args = { ...input };
  const problems = [];
  for (const k of ARRAY_FIELDS) {
    let v = args[k];
    if (v === undefined || v === null || v === '') { args[k] = []; continue; }
    if (typeof v === 'string' && v.includes('<parameter name=')) {
      problems.push(`${k}: XML-style list`);
      v = xmlItems(v);
    } else if (typeof v === 'string') {
      try { v = JSON.parse(v); } catch { problems.push(`${k}: unparseable string`); v = []; }
    }
    if (v && typeof v === 'object' && !Array.isArray(v)) v = Object.keys(v).every((n) => /^\d+$/.test(n)) ? Object.values(v) : [v];
    if (!Array.isArray(v)) { problems.push(`${k}: ${typeof v}`); v = []; }
    args[k] = v;
  }
  for (const k of Object.keys(args).filter((n) => /^\d+$/.test(n))) {
    const leaked = typeof args[k] === 'string' ? xmlItems(args[k]) : [args[k]];
    delete args[k];
    problems.push(`list item ${k} outside its list`);
    for (const item of leaked) {
      const home = item && typeof item === 'object' ? SHAPES.find(([, fits]) => fits(item)) : null;
      if (home) args[home[0]].push(item);
    }
  }
  for (const k of Object.keys(args)) if (!(k in TOOL_SCHEMA.properties)) problems.push(`unexpected key ${k.slice(0, 40)}`);
  // Later 8D sections without any cause or action is very unlikely in a real reply, and has been seen once as a
  // model slip (V13 in eval/REPORT.md). It is worth one more call.
  const later = args.effectiveness_present || args.read_across_present || args.document_updates.length;
  if (args.is_corrective_action_response && later && !args.root_causes.length && !args.actions.length) problems.push('later 8D sections but no causes or actions');
  return { args, problems };
}

const RETRY_NOTE = (problems) => `Your previous ${TOOL_NAME} call could not be read (${problems.slice(0, 4).join('; ')}). Call ${TOOL_NAME} again with the complete record. Give every list field as a JSON array of objects, for example "root_causes": [{"type": "occurrence", "statement": "...", ...}], and never put <parameter> tags inside a value.`;

/** Calls the model once (retrying once on a malformed tool call). Returns { data, usage, ms, model }. */
export async function extract(input, { model = REVIEW_MODEL } = {}) {
  const messages = [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: buildUserPrompt(input) },
  ];
  let lastErr;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const t0 = Date.now();
    const res = await chat({
      model,
      messages,
      max_completion_tokens: 6000,
      tools: [{ type: 'function', function: { name: TOOL_NAME, description: 'Record the structure of the supplier reply.', parameters: TOOL_SCHEMA } }],
      tool_choice: { type: 'function', function: { name: TOOL_NAME } },
    });
    const call = res?.choices?.[0]?.message?.tool_calls?.find((c) => c.function?.name === TOOL_NAME);
    let args = call?.function?.arguments;
    if (typeof args === 'string') {
      try { args = JSON.parse(args); } catch { args = null; }
    }
    if (args && typeof args === 'object' && 'root_causes' in args && 'containment_present' in args) {
      const { args: fixed, problems } = normalizeArgs(args);
      if (!problems.length || attempt === 2) {
        if (problems.length) console.warn('extraction kept with problems', JSON.stringify(problems));
        return { raw: args, data: unflatten(fixed), usage: res.usage || {}, ms: Date.now() - t0, model, attempts: attempt, problems };
      }
      console.warn('malformed extraction, retrying', JSON.stringify(problems));
      lastErr = new Error(`Malformed ${TOOL_NAME} call: ${problems.join('; ')}`);
      // The same prompt tends to repeat the same slip, so say what was wrong.
      messages[1] = { role: 'user', content: `${buildUserPrompt(input)}\n\n${RETRY_NOTE(problems)}` };
      continue;
    }
    lastErr = new Error(`Model returned no usable ${TOOL_NAME} call (finish_reason ${res?.choices?.[0]?.finish_reason})`);
  }
  throw lastErr;
}

const arr = (x) => (Array.isArray(x) ? x : []);
const obj = (x) => (x && typeof x === 'object' ? x : {});

/**
 * Drops every item whose quote is not verbatim in the supplier text (or, for earlier_quote, in the history text).
 * Returns { data, dropped } where dropped lists what was removed, for the audit record.
 */
export function verifyQuotes(raw, supplierText, historyText = '', validKeys = []) {
  const hay = norm(supplierText);
  const hist = norm(historyText);
  const dropped = [];
  const ok = (q) => quoteFound(q, hay);
  const keepQuote = (q, where) => {
    if (!q) return '';
    if (ok(q)) return q;
    dropped.push({ where, quote: q });
    return '';
  };
  const d = obj(raw);
  const c = obj(d.containment);
  const cov = (x, where) => {
    const o = obj(x);
    const quote = keepQuote(o.quote, where);
    return { covered: Boolean(o.covered && quote), quote };
  };
  const flag = (x, where) => {
    const o = obj(x);
    const quote = keepQuote(o.quote, where);
    return { present: Boolean(o.present && quote), quote };
  };
  const containmentQuote = keepQuote(c.quote, 'containment');
  const out = {
    is_corrective_action_response: Boolean(d.is_corrective_action_response),
    summary: String(d.summary || ''),
    containment: {
      present: Boolean(c.present && containmentQuote),
      quote: containmentQuote,
      supplier_stock: cov(c.supplier_stock, 'containment.supplier_stock'),
      in_transit: cov(c.in_transit, 'containment.in_transit'),
      customer_stock: cov(c.customer_stock, 'containment.customer_stock'),
      quantities: flag(c.quantities, 'containment.quantities'),
      clean_point: flag(c.clean_point, 'containment.clean_point'),
    },
    root_causes: arr(d.root_causes)
      .map((r, i) => ({ ...obj(r), quote: keepQuote(r?.quote, `root_causes[${i}]`), verification_quote: r?.verification_quote && ok(r.verification_quote) ? r.verification_quote : '' }))
      .filter((r) => r.quote),
    actions: arr(d.actions)
      .map((a, i) => ({
        ...obj(a),
        quote: keepQuote(a?.quote, `actions[${i}]`),
        owner_quote: a?.owner_quote && ok(a.owner_quote) ? a.owner_quote : '',
        due_quote: a?.due_quote && ok(a.due_quote) ? a.due_quote : '',
        due_date: a?.due_quote && ok(a.due_quote) && /^\d{4}-\d{2}-\d{2}$/.test(a?.due_date || '') ? a.due_date : '',
      }))
      .filter((a) => a.quote),
    effectiveness: (() => {
      const e = obj(d.effectiveness);
      const quote = keepQuote(e.quote, 'effectiveness');
      return { present: Boolean(e.present && quote), quote, method: quote ? e.method || 'statement_only' : 'none' };
    })(),
    document_updates: arr(d.document_updates).map((u, i) => ({ ...obj(u), quote: keepQuote(u?.quote, `document_updates[${i}]`) })).filter((u) => u.quote),
    read_across: flag(d.read_across, 'read_across'),
    evidence_mentioned: arr(d.evidence_mentioned).map((u, i) => ({ ...obj(u), quote: keepQuote(u?.quote, `evidence_mentioned[${i}]`) })).filter((u) => u.quote),
    isolated_claim: flag(d.isolated_claim, 'isolated_claim'),
    promised: arr(d.promised).map((p, i) => ({ ...obj(p), quote: keepQuote(p?.quote, `promised[${i}]`), date: /^\d{4}-\d{2}-\d{2}$/.test(p?.date || '') ? p.date : '' })).filter((p) => p.quote),
    previous_questions: arr(d.previous_questions).map((p) => ({ ...obj(p), quote: p?.quote && ok(p.quote) ? p.quote : '' })),
    history_matches: arr(d.history_matches).filter((m, i) => {
      const good = validKeys.includes(m?.scar_key) && ok(m?.current_quote) && quoteFound(m?.earlier_quote, hist);
      if (!good) dropped.push({ where: `history_matches[${i}]`, quote: `${m?.scar_key}: ${m?.current_quote} / ${m?.earlier_quote}` });
      return good;
    }),
  };
  // An answer to a previous question only counts if its quote checks out.
  out.previous_questions = out.previous_questions.map((p) => (p.status !== 'not_answered' && !p.quote ? { ...p, status: 'not_answered' } : p));
  return { data: out, dropped };
}
