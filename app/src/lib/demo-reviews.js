// Stored reviews for the seeded demo replies: the app's own extraction (Forge LLM, the review model), captured on
// 21 Dec 2026 through the development evaluation op and saved here, so adding demo data costs no AI calls. Seeding still
// runs the quote check and the rules on them. {{d:N}}, {{dm:N}} and {{iso:N}} are dates N days from the seeding day.
// Regenerate after a prompt or schema change (see DECISIONS 25).
export const STORED = {
 "imported-0": {
  "is_corrective_action_response": true,
  "summary": "Supplier says lot L25-0877 was quarantined at its site and replaced with lot L25-0902. It blames the operator for not following the sealing work instruction and setting the dwell time too short. The operator was retrained, and peel strength will be monitored on the next three lots.",
  "containment": {
   "present": true,
   "quote": "lot L25-0877 at our site was quarantined (1,800 pcs) and replaced with lot L25-0902, which passed peel testing.",
   "supplier_stock": {
    "covered": true,
    "quote": "lot L25-0877 at our site was quarantined (1,800 pcs)"
   },
   "in_transit": {
    "covered": false,
    "quote": ""
   },
   "customer_stock": {
    "covered": false,
    "quote": ""
   },
   "quantities": {
    "present": true,
    "quote": "quarantined (1,800 pcs)"
   },
   "clean_point": {
    "present": true,
    "quote": "replaced with lot L25-0902, which passed peel testing"
   }
  },
  "root_causes": [
   {
    "type": "occurrence",
    "statement": "Operator did not follow the sealing work instruction and set the dwell time too short for this pouch size.",
    "quote": "the operator did not follow the sealing work instruction and set the dwell time too short for this pouch size.",
    "category": "human_error",
    "verification": "not_stated",
    "verification_quote": "",
    "restates_problem": false
   }
  ],
  "actions": [
   {
    "kind": "containment",
    "type": "inspection_sorting",
    "statement": "Quarantined lot L25-0877 (1,800 pcs) at supplier site and replaced it with lot L25-0902.",
    "quote": "lot L25-0877 at our site was quarantined (1,800 pcs) and replaced with lot L25-0902",
    "owner_quote": "",
    "due_date": "",
    "due_quote": "",
    "status": "done"
   },
   {
    "kind": "corrective",
    "type": "training",
    "statement": "Operator retrained on the sealing work instruction.",
    "quote": "the operator was retrained on the work instruction on 10 November 2025.",
    "owner_quote": "",
    "due_date": "2025-11-10",
    "due_quote": "on 10 November 2025",
    "status": "done"
   }
  ],
  "effectiveness": {
   "present": true,
   "quote": "We will monitor peel strength on the next three lots.",
   "method": "monitoring_plan"
  },
  "document_updates": [],
  "read_across": {
   "present": false,
   "quote": ""
  },
  "evidence_mentioned": [],
  "isolated_claim": {
   "present": false,
   "quote": ""
  },
  "promised": [],
  "previous_questions": [],
  "history_matches": []
 },
 "imported-1": {
  "is_corrective_action_response": true,
  "summary": "Supplier says the setter chose the wrong sealing recipe, sorted and scrapped 210 narrow-seal pouches from warehouse stock, and retrained the setter and posted a reminder.",
  "containment": {
   "present": true,
   "quote": "we sorted the remaining stock of lot L26-0311 in our warehouse (3,000 pcs) and found 210 pouches with narrow seals, which were scrapped.",
   "supplier_stock": {
    "covered": true,
    "quote": "we sorted the remaining stock of lot L26-0311 in our warehouse (3,000 pcs)"
   },
   "in_transit": {
    "covered": false,
    "quote": ""
   },
   "customer_stock": {
    "covered": false,
    "quote": ""
   },
   "quantities": {
    "present": true,
    "quote": "(3,000 pcs) and found 210 pouches with narrow seals, which were scrapped"
   },
   "clean_point": {
    "present": true,
    "quote": "Lots from L26-0330 onward are checked 100% until further notice."
   }
  },
  "root_causes": [
   {
    "type": "occurrence",
    "statement": "Setter selected the wrong sealing recipe for the 5 x 6.5 pouch (operator error).",
    "quote": "operator error. The setter selected the wrong sealing recipe for the 5 x 6.5 pouch.",
    "category": "human_error",
    "verification": "not_stated",
    "verification_quote": "",
    "restates_problem": false
   }
  ],
  "actions": [
   {
    "kind": "containment",
    "type": "inspection_sorting",
    "statement": "Sorted remaining warehouse stock of lot L26-0311 and scrapped 210 narrow-seal pouches.",
    "quote": "we sorted the remaining stock of lot L26-0311 in our warehouse (3,000 pcs)",
    "owner_quote": "",
    "due_date": "",
    "due_quote": "",
    "status": "done"
   },
   {
    "kind": "containment",
    "type": "inspection_sorting",
    "statement": "100% check of lots from L26-0330 onward until further notice.",
    "quote": "Lots from L26-0330 onward are checked 100% until further notice.",
    "owner_quote": "",
    "due_date": "",
    "due_quote": "",
    "status": "done"
   },
   {
    "kind": "corrective",
    "type": "training",
    "statement": "Setter retrained.",
    "quote": "the setter has been retrained",
    "owner_quote": "Owner: production supervisor",
    "due_date": "2026-03-21",
    "due_quote": "completed 21 March 2026",
    "status": "done"
   },
   {
    "kind": "corrective",
    "type": "reminder_awareness",
    "statement": "Reminder posted at the sealer.",
    "quote": "a reminder was posted at the sealer",
    "owner_quote": "Owner: production supervisor",
    "due_date": "2026-03-21",
    "due_quote": "completed 21 March 2026",
    "status": "done"
   }
  ],
  "effectiveness": {
   "present": false,
   "quote": "",
   "method": "none"
  },
  "document_updates": [],
  "read_across": {
   "present": false,
   "quote": ""
  },
  "evidence_mentioned": [],
  "isolated_claim": {
   "present": false,
   "quote": ""
  },
  "promised": [],
  "previous_questions": [],
  "history_matches": []
 },
 "imported-2": {
  "is_corrective_action_response": true,
  "summary": "Supplier says purchasing switched to a second resin source during a shortage without notifying us because their change procedure did not cover sub-supplier changes; held and scrapped affected lots, updated procedure, ERP blocking and FTIR outgoing check.",
  "containment": {
   "present": true,
   "quote": "we stopped shipments on 7 May. All 2271-RES stock was put on hold at our site (4 lots)",
   "supplier_stock": {
    "covered": true,
    "quote": "All 2271-RES stock was put on hold at our site (4 lots)"
   },
   "in_transit": {
    "covered": true,
    "quote": "in transit (1 lot, recalled to our warehouse)"
   },
   "customer_stock": {
    "covered": true,
    "quote": "at your site (lot B26-114, replaced)"
   },
   "quantities": {
    "present": true,
    "quote": "FTIR on every held lot found 2 lots made with the new resin; both were scrapped."
   },
   "clean_point": {
    "present": true,
    "quote": "Lot B26-131 is the first lot made only with approved resin and tested by FTIR."
   }
  },
  "root_causes": [
   {
    "type": "occurrence",
    "statement": "Purchasing switched to a second resin source during a shortage; change procedure did not treat sub-supplier change as notifiable, so no notice was sent.",
    "quote": "Our change procedure did not treat a sub-supplier change as a notifiable change, so no notice was sent.",
    "category": "change_control",
    "verification": "verified_with_evidence",
    "verification_quote": "Confirmed by comparing FTIR spectra of retained samples from both resin sources.",
    "restates_problem": false
   },
   {
    "type": "escape",
    "statement": "Outgoing inspection checks only dimensions and burst pressure, which cannot detect a resin change.",
    "quote": "our outgoing inspection checks dimensions and burst pressure only; neither detects a resin change.",
    "category": "measurement_inspection",
    "verification": "not_stated",
    "verification_quote": "",
    "restates_problem": false
   }
  ],
  "actions": [
   {
    "kind": "corrective",
    "type": "document_update",
    "statement": "Change procedure QP-07 now lists sub-supplier changes as notifiable to customers.",
    "quote": "Change procedure QP-07 now lists sub-supplier changes as notifiable to customers.",
    "owner_quote": "Owner: Quality Manager",
    "due_date": "2026-05-20",
    "due_quote": "done 20 May 2026",
    "status": "done"
   },
   {
    "kind": "corrective",
    "type": "error_proofing",
    "statement": "Approved sub-supplier list loaded into ERP to block purchase orders to unapproved sources.",
    "quote": "Approved sub-supplier list loaded into our ERP so purchase orders to unapproved sources are blocked.",
    "owner_quote": "Owner: Purchasing Lead",
    "due_date": "2026-05-28",
    "due_quote": "done 28 May 2026",
    "status": "done"
   },
   {
    "kind": "corrective",
    "type": "inspection_sorting",
    "statement": "FTIR fingerprint added to outgoing inspection and control plan.",
    "quote": "FTIR fingerprint added to outgoing inspection and to the control plan.",
    "owner_quote": "Owner: Lab Supervisor",
    "due_date": "2026-05-25",
    "due_quote": "done 25 May 2026",
    "status": "done"
   },
   {
    "kind": "containment",
    "type": "inspection_sorting",
    "statement": "Shipments stopped, stock held, FTIR on all held lots, two lots scrapped, in-transit lot recalled, customer lot replaced.",
    "quote": "FTIR on every held lot found 2 lots made with the new resin; both were scrapped.",
    "owner_quote": "",
    "due_date": "2026-05-07",
    "due_quote": "we stopped shipments on 7 May",
    "status": "done"
   }
  ],
  "effectiveness": {
   "present": true,
   "quote": "FTIR results for the next six lots will be sent with each shipment.",
   "method": "monitoring_plan"
  },
  "document_updates": [
   {
    "document": "procedure",
    "quote": "Change procedure QP-07 now lists sub-supplier changes as notifiable to customers."
   },
   {
    "document": "control_plan",
    "quote": "FTIR fingerprint added to outgoing inspection and to the control plan."
   },
   {
    "document": "pfmea",
    "quote": "PFMEA updated for raw-material changes."
   }
  ],
  "read_across": {
   "present": true,
   "quote": "the same check was applied to our other three resin grades; no other source changes were found."
  },
  "evidence_mentioned": [],
  "isolated_claim": {
   "present": false,
   "quote": ""
  },
  "promised": [
   {
    "element": "effectiveness",
    "date": "",
    "quote": "FTIR results for the next six lots will be sent with each shipment."
   }
  ],
  "previous_questions": [],
  "history_matches": []
 },
 "live-kestrel": {
  "is_corrective_action_response": true,
  "summary": "Supplier says weld current on cell 3 drifted after an electrode change that was never validated, and visual-only final inspection missed it; they contained stock, revalidated the process, locked the electrode type in the recipe, and added pull testing.",
  "containment": {
   "present": true,
   "quote": "on {{d:-5}} we stopped shipping KP-3005-J. We put on hold 1,150 parts at our site, recalled 300 parts in transit, and replaced the 400 parts of lot K26-0907 at your site.",
   "supplier_stock": {
    "covered": true,
    "quote": "We put on hold 1,150 parts at our site"
   },
   "in_transit": {
    "covered": true,
    "quote": "recalled 300 parts in transit"
   },
   "customer_stock": {
    "covered": true,
    "quote": "replaced the 400 parts of lot K26-0907 at your site"
   },
   "quantities": {
    "present": true,
    "quote": "All held parts were pull-tested: 31 failed and were scrapped."
   },
   "clean_point": {
    "present": true,
    "quote": "Lot K26-0921 is the first lot welded after the fix and passed 100% pull testing."
   }
  },
  "root_causes": [
   {
    "type": "occurrence",
    "statement": "Weld current on cell 3 drifted after an electrode change because welding parameters were never validated for the new electrode type.",
    "quote": "the weld current on cell 3 drifted after an electrode change because the welding parameters were never validated for the new electrode type",
    "category": "change_control",
    "verification": "verified_with_evidence",
    "verification_quote": "Confirmed by reproducing weak welds with the old settings and the new electrode, and eliminating them with the corrected settings.",
    "restates_problem": false
   },
   {
    "type": "escape",
    "statement": "Final inspection was visual only, which cannot detect a weak weld.",
    "quote": "our final inspection was visual only, which cannot detect a weak weld",
    "category": "measurement_inspection",
    "verification": "not_stated",
    "verification_quote": "",
    "restates_problem": false
   }
  ],
  "actions": [
   {
    "kind": "corrective",
    "type": "process_change",
    "statement": "Weld process revalidated (IQ/OQ/PQ) for the new electrode type.",
    "quote": "Weld process revalidated (IQ/OQ/PQ) for the new electrode type.",
    "owner_quote": "Owner: Process Engineer",
    "due_date": "{{iso:-2}}",
    "due_quote": "done {{d:-2}}",
    "status": "done"
   },
   {
    "kind": "corrective",
    "type": "error_proofing",
    "statement": "Electrode type locked in welder recipe; machine will not start with an unvalidated electrode.",
    "quote": "Electrode type is now locked in the welder's recipe; the machine will not start with an unvalidated electrode.",
    "owner_quote": "Owner: Maintenance Lead",
    "due_date": "{{iso:-1}}",
    "due_quote": "done {{d:-1}}",
    "status": "done"
   },
   {
    "kind": "corrective",
    "type": "inspection_sorting",
    "statement": "Destructive pull test added for 5 parts per lot, from lot K26-0921.",
    "quote": "Destructive pull test added for 5 parts per lot.",
    "owner_quote": "Owner: Quality Engineer",
    "due_date": "",
    "due_quote": "from lot K26-0921",
    "status": "done"
   }
  ],
  "effectiveness": {
   "present": true,
   "quote": "pull-test results for the next ten lots will be sent with each shipment.",
   "method": "monitoring_plan"
  },
  "document_updates": [
   {
    "document": "pfmea",
    "quote": "PFMEA and control plan updated (rev F)."
   },
   {
    "document": "control_plan",
    "quote": "PFMEA and control plan updated (rev F)."
   }
  ],
  "read_across": {
   "present": true,
   "quote": "the two other welding cells were checked with the same pull test and showed no weak welds."
  },
  "evidence_mentioned": [
   {
    "what": "Revalidation report and pull-test data",
    "quote": "Evidence attached: revalidation report and pull-test data."
   }
  ],
  "isolated_claim": {
   "present": false,
   "quote": ""
  },
  "promised": [
   {
    "element": "effectiveness",
    "date": "",
    "quote": "pull-test results for the next ten lots will be sent with each shipment."
   }
  ],
  "previous_questions": [],
  "history_matches": []
 },
 "live-brightwater": {
  "is_corrective_action_response": true,
  "summary": "Supplier reports containment (held stock at site and in transit, replaced lot at customer, 100% pressure test, 41 scrapped) and says the root cause investigation is ongoing, with the full 8D promised by {{d:25}}.",
  "containment": {
   "present": true,
   "quote": "We have contained the issue. All ET-150 stock at our site (2,200 sets) and in transit (800 sets) is on hold, and we replaced lot B26-388 at your site.",
   "supplier_stock": {
    "covered": true,
    "quote": "All ET-150 stock at our site (2,200 sets)"
   },
   "in_transit": {
    "covered": true,
    "quote": "in transit (800 sets) is on hold"
   },
   "customer_stock": {
    "covered": true,
    "quote": "we replaced lot B26-388 at your site"
   },
   "quantities": {
    "present": true,
    "quote": "Every held set was pressure-tested: 41 leaked and were scrapped."
   },
   "clean_point": {
    "present": true,
    "quote": "Lot B26-402 is the first lot made after we added 100% pressure testing and is clean."
   }
  },
  "root_causes": [],
  "actions": [
   {
    "kind": "containment",
    "type": "inspection_sorting",
    "statement": "Held all ET-150 stock at site and in transit and pressure-tested every held set; leakers scrapped.",
    "quote": "Every held set was pressure-tested: 41 leaked and were scrapped.",
    "owner_quote": "",
    "due_date": "",
    "due_quote": "",
    "status": "done"
   },
   {
    "kind": "containment",
    "type": "other",
    "statement": "Replaced lot B26-388 at the customer's site.",
    "quote": "we replaced lot B26-388 at your site",
    "owner_quote": "",
    "due_date": "",
    "due_quote": "",
    "status": "done"
   },
   {
    "kind": "containment",
    "type": "inspection_sorting",
    "statement": "Added 100% pressure testing to production.",
    "quote": "Lot B26-402 is the first lot made after we added 100% pressure testing and is clean.",
    "owner_quote": "",
    "due_date": "",
    "due_quote": "",
    "status": "done"
   }
  ],
  "effectiveness": {
   "present": false,
   "quote": "",
   "method": "none"
  },
  "document_updates": [],
  "read_across": {
   "present": false,
   "quote": ""
  },
  "evidence_mentioned": [],
  "isolated_claim": {
   "present": false,
   "quote": ""
  },
  "promised": [
   {
    "element": "full_8d",
    "date": "{{iso:25}}",
    "quote": "We will send the full 8D report by {{d:25}}."
   }
  ],
  "previous_questions": [],
  "history_matches": []
 }
};
