// Function handlers referenced by manifest.yml.
import { getScar } from './lib/store';
import { lozenge } from './lib/view';

export { handler } from './resolvers';
export { adminHandler } from './admin';
export { onComment, onCreated, reviewConsumer, dailyWatch } from './backend';

/** jira:issueContext dynamic properties: the lozenge shown while the panel is collapsed. */
export async function panelStatus(payload) {
  const key = payload?.extension?.issue?.key;
  const scar = key ? await getScar(key).catch(() => null) : null;
  const l = lozenge(scar);
  return l ? { status: { type: 'lozenge', value: l } } : {};
}
export { listScarsNeedingAttention, getScarReview, getSupplierHistory, check8dText, compareSupplierReply, suggestSupplierQuestion } from './rovo';
