// Demo data. Companies and people are fictional; defect scenarios marked with a recall number are adapted from
// public FDA recall records (openFDA, CC0). Supplier replies are written for the demo after common patterns
// described by practitioners (see research/voices-and-rules.md). Everything carries the label `demo-data`.

import { STORED } from './demo-reviews';

export const DEMO_LABELS = ['demo-data'];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/**
 * The date `offset` days from `now`, as a supplier writes it ("21 December 2026"). Demo replies are written with these,
 * so their dates fit the day they are added (the seeding, or the engineer filling in a round), whenever that is.
 */
export const dayText = (offset = 0, now = Date.now()) => {
  const d = new Date(now + offset * 86400000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/**
 * The stored extraction for a seeded demo reply (`imported-0..2`, `live-kestrel`, `live-brightwater`), with its dates
 * filled in for the seeding day. Seeding reviews these without calling the model.
 */
export function storedReview(id, now = Date.now()) {
  const t = STORED[id];
  if (!t) return null;
  const iso = (o) => new Date(now + o * 86400000).toISOString().slice(0, 10);
  const json = JSON.stringify(t).replace(/\{\{(d|dm|iso):(-?\d+)\}\}/g, (_, k, o) => (k === 'd' ? dayText(+o, now) : k === 'dm' ? dayText(+o, now).replace(/ \d{4}$/, '') : iso(+o)));
  return { data: JSON.parse(json), model: 'stored demo review (the app\'s own extraction, captured 21 Dec 2026)' };
}

const footer = (source) => `\n\n${source ? `Scenario adapted from FDA recall ${source} (openFDA, CC0). ` : 'Fictional demo scenario. '}Companies and people are fictional.`;

export const SUPPLIERS = [
  { key: 'calder', name: 'Calder Packaging (demo)', contact: 'Dana Whitfield', tag: 'sq-calder' },
  { key: 'brightwater', name: 'Brightwater Polymers (demo)', contact: 'Marco Ruiz', tag: 'sq-brightwater' },
  { key: 'kestrel', name: 'Kestrel Precision (demo)', contact: 'Priya Natarajan', tag: 'sq-kestrel' },
];

/** Closed SCARs from before the app was installed, with their original dates. */
export const IMPORTED = [
  {
    supplier: 'calder',
    summary: 'Low peel strength on sterile barrier pouch, part 317036, lot L25-0877',
    problem: 'Peel tests at incoming inspection found 14 of 50 pouches below the 1.2 N/15 mm minimum seal strength (part 317036, lot L25-0877). The lot is on hold.',
    raisedOn: '2025-11-04', acceptedOn: '2025-11-20', closedOn: '2026-02-18', watchDays: 90, part: '317036', lot: 'L25-0877', source: '',
    reply: `Containment: lot L25-0877 at our site was quarantined (1,800 pcs) and replaced with lot L25-0902, which passed peel testing.

Root cause: the operator did not follow the sealing work instruction and set the dwell time too short for this pouch size.

Corrective action: the operator was retrained on the work instruction on 10 November 2025.

We will monitor peel strength on the next three lots.`,
  },
  {
    supplier: 'calder',
    summary: 'Seal width below specification on sterile barrier pouch, part 317036, lot L26-0311',
    problem: 'Seal width measured 4.1 to 4.6 mm against a 5.0 mm minimum on 22 of 80 samples (part 317036, lot L26-0311).',
    raisedOn: '2026-03-14', acceptedOn: '2026-03-30', closedOn: '2026-06-30', watchDays: 90, part: '317036', lot: 'L26-0311', source: '',
    reply: `Containment: we sorted the remaining stock of lot L26-0311 in our warehouse (3,000 pcs) and found 210 pouches with narrow seals, which were scrapped. Lots from L26-0330 onward are checked 100% until further notice.

Root cause: operator error. The setter selected the wrong sealing recipe for the 5 x 6.5 pouch.

Corrective action: the setter has been retrained and a reminder was posted at the sealer. Owner: production supervisor, completed 21 March 2026.`,
  },
  {
    supplier: 'brightwater',
    summary: 'Resin composition change without notice on catheter tubing, part 2271-RES, lot B26-114',
    problem: 'FTIR at incoming inspection showed an additive peak on tubing lot B26-114 that does not match the approved resin. The resin sub-supplier appears to have changed without notice.',
    // Accepted and watched with no repeat, but not closed yet: the demo's "Close as effective?" example.
    raisedOn: '2026-05-06', acceptedOn: '2026-06-01', closedOn: null, watchEnded: true, watchDays: 90, part: '2271-RES', lot: 'B26-114', source: 'Z-0699-2019',
    reply: `Containment: we stopped shipments on 7 May. All 2271-RES stock was put on hold at our site (4 lots), in transit (1 lot, recalled to our warehouse) and at your site (lot B26-114, replaced). FTIR on every held lot found 2 lots made with the new resin; both were scrapped. Lot B26-131 is the first lot made only with approved resin and tested by FTIR.

Root cause (occurrence): our purchasing team switched to a second resin source during a shortage. Our change procedure did not treat a sub-supplier change as a notifiable change, so no notice was sent. Confirmed by comparing FTIR spectra of retained samples from both resin sources.

Root cause (escape): our outgoing inspection checks dimensions and burst pressure only; neither detects a resin change.

Corrective actions:
1. Change procedure QP-07 now lists sub-supplier changes as notifiable to customers. Owner: Quality Manager, done 20 May 2026.
2. Approved sub-supplier list loaded into our ERP so purchase orders to unapproved sources are blocked. Owner: Purchasing Lead, done 28 May 2026.
3. FTIR fingerprint added to outgoing inspection and to the control plan. Owner: Lab Supervisor, done 25 May 2026.

Effectiveness: FTIR results for the next six lots will be sent with each shipment. Read-across: the same check was applied to our other three resin grades; no other source changes were found. PFMEA updated for raw-material changes.`,
  },
];

/** Live scenarios raised as real requests. `reply` is added as a forwarded email; null means "waiting". */
export const LIVE = [
  {
    supplier: 'kestrel',
    summary: 'Weld defects on forceps jaw sub-assembly, part KP-3005-J, lot K26-0907',
    problem: (d) => `Pull testing at incoming inspection on ${d(-6)} broke 12 of 400 jaw sub-assemblies at the weld (part KP-3005-J, lot K26-0907). Broken welds can make the jaw fail during use.`,
    part: 'KP-3005-J', lot: 'K26-0907', source: 'Z-1638-2026',
    reply: (d) => `Hello,

Containment: on ${d(-5)} we stopped shipping KP-3005-J. We put on hold 1,150 parts at our site, recalled 300 parts in transit, and replaced the 400 parts of lot K26-0907 at your site. All held parts were pull-tested: 31 failed and were scrapped. Lot K26-0921 is the first lot welded after the fix and passed 100% pull testing.

Root cause (occurrence): the weld current on cell 3 drifted after an electrode change because the welding parameters were never validated for the new electrode type. Confirmed by reproducing weak welds with the old settings and the new electrode, and eliminating them with the corrected settings.

Root cause (escape): our final inspection was visual only, which cannot detect a weak weld.

Corrective actions:
1. Weld process revalidated (IQ/OQ/PQ) for the new electrode type. Owner: Process Engineer, done ${d(-2)}.
2. Electrode type is now locked in the welder's recipe; the machine will not start with an unvalidated electrode. Owner: Maintenance Lead, done ${d(-1)}.
3. Destructive pull test added for 5 parts per lot. Owner: Quality Engineer, from lot K26-0921.

Effectiveness: pull-test results for the next ten lots will be sent with each shipment. PFMEA and control plan updated (rev F). Read-across: the two other welding cells were checked with the same pull test and showed no weak welds.

Evidence attached: revalidation report and pull-test data.

Regards,
Priya Natarajan`,
    // Small synthetic files so the reply's "Evidence attached" is true on the request.
    attachments: (d) => [
      { filename: 'KP-3005-J weld revalidation summary.txt', type: 'text/plain', content: revalidationSummary(d) },
      { filename: 'KP-3005-J pull test lot K26-0921.csv', type: 'text/csv', content: pullTestCsv() },
    ],
  },
  {
    supplier: 'brightwater',
    summary: 'Leak at bonded junction of extension tubing set, part ET-150, lot B26-388',
    problem: 'Pressure testing found 9 of 600 extension tubing sets leaking at the bonded junction (part ET-150, lot B26-388). Sets that leak cannot be used for infusion.',
    part: 'ET-150', lot: 'B26-388', source: 'Z-0449-2027',
    reply: (d) => `Hi,

We have contained the issue. All ET-150 stock at our site (2,200 sets) and in transit (800 sets) is on hold, and we replaced lot B26-388 at your site. Every held set was pressure-tested: 41 leaked and were scrapped. Lot B26-402 is the first lot made after we added 100% pressure testing and is clean.

The root cause investigation is ongoing. We will send the full 8D report by ${d(25)}.

Best regards,
Marco Ruiz`,
  },
  {
    supplier: 'calder',
    golden: true,
    summary: 'Seal gap on sterile barrier pouch, part 317036, lot L26-1042',
    problem: 'During post-sterilisation inspection of flow-rate tubing sets packed in your 5 x 6.5 sterile barrier pouch (part 317036, lot L26-1042), we rejected 701 of 3,195 units for a visible gap in the manufacturing seal. A seal gap breaks the sterile barrier, so all stock from this lot is on hold at our site.',
    part: '317036', lot: 'L26-1042', source: 'Z-0317-2018',
    reply: null,
  },
];

/**
 * The golden SCAR's two supplier replies, for the "Fill in the demo supplier's reply" link in the panel. Round 1 blames
 * the operator a third time; round 2 answers the questions with an interlock and attaches the documents it mentions.
 * `earlierKeys` are the supplier's earlier SCARs on this site, so the reply names the real keys.
 */
export function goldenReply(round, { now = Date.now(), earlierKeys = [] } = {}) {
  const d = (o) => dayText(o, now);
  if (round <= 1) {
    return `FYI, Calder's answer came to me directly.

---------- Forwarded message ---------
From: Dana Whitfield <dana.whitfield@calder.example>
Date: ${new Date(now).toUTCString()}
Subject: RE: Seal gap on sterile barrier pouch, part 317036, lot L26-1042
To: Supplier Quality <sqe@harborlane.example>

Hi,

Thank you for raising this. We have investigated the seal gap on lot L26-1042.

Containment: all remaining pouches from lot L26-1042 in our warehouse (2,400 pcs) were put on hold and 100% visually inspected; 37 had seal defects and were scrapped.

Root cause: the operator on the night shift did not follow work instruction WI-SEAL-04 and started the run before the sealer reached temperature, which caused an incomplete seal on part of the lot.

Corrective action: the operator has been retrained on WI-SEAL-04 and all sealing operators were reminded of the warm-up requirement at the shift briefing on ${d(-1)}.

We consider this an isolated incident and are confident it will not happen again.

Best regards,
Dana Whitfield
Quality Manager, Calder Packaging`;
  }
  const behind = earlierKeys.length ? `${earlierKeys.join(', ')} and this case` : 'our two earlier seal SCARs (lots L25-0877 and L26-0311) and this case';
  return `Hi,

Thank you for the questions. Please find our updated 8D below.

1. Why operator error keeps coming back: our sealer lets a run start before the jaws reach temperature, and the warm-up and recipe checks depend on the operator remembering them. That is the process weakness behind ${behind}. We have now installed a temperature interlock on sealer S2: the start button stays locked until both jaws have been at 180 °C ±5 °C for two minutes, and the recipe is selected by barcode instead of by hand. Installed and validated on ${d(0)} by our maintenance lead, Tom Price. We confirmed the cause with a trial the same day: starting the sealer at 150 °C gave the same seal gap on 9 of 20 pouches, and at 180 °C none of 20 had a gap.

2. Containment: besides the 2,400 pcs in our warehouse, we recalled the 1,200 pcs in transit to you (pallets 88 and 89) and inspected them 100%: 11 had seal gaps and were scrapped. The 3,195 pcs at your site will be replaced by lot L26-1057.

3. Clean point: lot L26-1057, sealed on ${d(0)} after the interlock was installed, is the first certified-good lot. 100% visual inspection and peel tests found 0 seal gaps in 3,200 pcs.

4. Other lots: we checked the sealer temperature logs for every lot sealed since ${d(-50)} (14 lots). Only L26-1042 was started below temperature, so no other lots are affected.

5. Why we did not catch it: the visual seal check was done only at the start of each shift. This run was restarted mid-shift after a breakdown, so no check was done before packing. The control plan now requires a first-off seal check and peel test after every restart.

6. Effectiveness: we will run 100% visual inspection and an hourly peel test on the next 10 lots and send the results with each delivery. Our target is zero seal gaps.

7. Documents: PFMEA rev F, control plan rev H and work instruction WI-SEAL-04 rev 6 are updated and attached.

8. Similar parts: we checked the other two pouch sizes sealed on the same machine (parts 317034 and 317038). Their logs show no start below temperature, and the interlock covers all three parts.

Best regards,
Dana Whitfield
Quality Manager, Calder Packaging`;
}

/** The three documents the round-2 reply says are attached (synthetic, marked as demo data). */
export function goldenDocuments(now = Date.now()) {
  const d = dayText(0, now);
  return [
    { filename: 'PFMEA-317036-revF.txt', type: 'text/plain', content: `DEMO DATA - synthetic example, not a real document.
Calder Packaging (demo) - Process FMEA, pouch sealing, sealer S2 - rev F (${d})
Part 317036 (5 x 6.5 sterile barrier pouch), also 317034 and 317038

Step 40 Heat seal | Failure mode: incomplete seal / seal gap | Effect: sterile barrier broken
  Cause: run started before jaws reach set temperature  | S 9 | O 3 -> 1 | D 6 -> 2 | RPN 162 -> 18
  Prevention control (new): temperature interlock, start locked until both jaws at 180 C +/- 5 C for 2 min
  Cause: wrong recipe selected by hand                    | S 9 | O 3 -> 1 | D 5 -> 2 | RPN 135 -> 18
  Prevention control (new): recipe selected by barcode scan
  Detection control (new): first-off seal check and peel test after every restart
` },
    { filename: 'ControlPlan-317036-revH.txt', type: 'text/plain', content: `DEMO DATA - synthetic example, not a real document.
Calder Packaging (demo) - Control plan, part 317036 - rev H (${d})

Op 40 Heat seal
  Characteristic: seal integrity (no gaps)   Method: visual, 100%            Frequency: continuous
  Characteristic: peel strength              Method: peel test, 5 pcs         Frequency: hourly and after every restart (was every 4 h)
  Characteristic: jaw temperature            Method: interlock + log           Frequency: every cycle
  Reaction plan: stop, hold since last good check, notify quality
` },
    { filename: 'WI-SEAL-04-rev6.txt', type: 'text/plain', content: `DEMO DATA - synthetic example, not a real document.
Calder Packaging (demo) - Work instruction WI-SEAL-04 - rev 6 (${d})

1. Scan the recipe barcode on the job card. The sealer loads the recipe; manual selection is disabled.
2. Wait for the green READY light. The start button is locked until both jaws are at 180 C +/- 5 C for 2 minutes.
3. After any stop or breakdown, seal 5 first-off pouches, check visually and peel test before packing.
4. Record the first-off result on the job card.
` },
  ];
}

export const describe = (s, now = Date.now()) => `${typeof s.problem === 'function' ? s.problem((o) => dayText(o, now)) : s.problem}${footer(s.source)}`;

export const forwarded = (from, summary, reply) =>
  `Forwarding the supplier's reply, which came to me directly.\n\n---------- Forwarded message ---------\nFrom: ${from}\nDate: ${new Date().toUTCString()}\nSubject: RE: ${summary}\n\n${reply}`;

// --- Synthetic evidence files for the Kestrel reply (demo data, not real measurements).
const revalidationSummary = (d) => `DEMO DATA - synthetic example, not a real report.
Kestrel Precision (demo) - Weld process revalidation, cell 3, electrode type E-40
Part KP-3005-J forceps jaw sub-assembly

IQ: welder, electrode holder and recipe lock installed and verified - pass (${d(-4)})
OQ: weld current window 2.1-2.5 kA tested at both limits, 30 parts each - all pull values above 40 N - pass (${d(-3)})
PQ: 3 lots of 125 parts at nominal settings - minimum pull 46.8 N, Cpk 1.71 - pass (${d(-2)})
Recipe lock: machine refuses to start with electrode type E-32 (tested ${d(-1)})
Approved: Process Engineer, Quality Manager`;

function pullTestCsv() {
  // Deterministic pseudo-random pull forces around 52 N (spec minimum 40 N).
  let x = 7;
  const rows = ['sample,lot,pull_force_N,spec_min_N,result'];
  for (let i = 1; i <= 32; i += 1) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const force = (47 + (x % 1000) / 100).toFixed(1);
    rows.push(`${i},K26-0921,${force},40,pass`);
  }
  return `# DEMO DATA - synthetic example\n${rows.join('\n')}\n`;
}
