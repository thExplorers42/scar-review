// Reset the example data in one go: Remove example data, then Add example data, on the setup page.
// Run from the repo folder: ../tools/pw tools/browser/reset-demo.mjs   (about 1 minute, headless, signed in)
// It removes only the six example requests. Delete requests you raised yourself by hand first.
page.setDefaultTimeout(15000);
const btn = (n) => page.getByRole('button', { name: n, exact: true });
await page.goto(site + '/jira/settings/apps/c3956479-c6c4-4cde-bc7a-624dabeb1a02/71396ad3-7469-4f51-999b-ca5ba848e2b1');
await btn('Take the tour').or(btn('Skip')).first().waitFor({ timeout: 30000 });
if (await btn('Skip').count()) await btn('Skip').click();
await page.getByRole('tab', { name: 'Example data' }).click();
await btn('Remove example data').or(btn('Add example data')).first().waitFor();
if (await btn('Remove example data').count()) {
  await btn('Remove example data').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Remove' }).click();
}
await btn('Add example data').waitFor({ timeout: 60000 });
await page.waitForTimeout(800);
await btn('Add example data').click();
await btn('Remove example data').waitFor({ timeout: 120000 });
console.log('Example data is reset. Calder is waiting for the supplier.');
