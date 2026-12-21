// Root-cause categories in plain words, for the panel's history, the SCAR list and its chart.

/** Short names for the root-cause categories the review assigns. */
export const CAUSE_LABEL = {
  human_error: 'Operator error',
  method_process: 'Process',
  machine_equipment: 'Equipment',
  material_component: 'Material',
  sub_supplier: 'Sub-supplier',
  measurement_inspection: 'Inspection',
  design: 'Design',
  change_control: 'Change control',
  environment: 'Environment',
  other: 'Other',
};

/** Why the defect was made (occurrence) says more about a supplier than why it slipped through (escape). */
export function mainCause(rootCauses) {
  const c = (rootCauses || []).find((x) => x.type === 'occurrence') || (rootCauses || [])[0];
  return c ? CAUSE_LABEL[c.category] || CAUSE_LABEL.other : '';
}
