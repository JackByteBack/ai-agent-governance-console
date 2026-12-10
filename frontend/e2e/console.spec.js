import { test, expect } from '@playwright/test';
test('full governance demo and responsive layout', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByLabel('Total actions', {exact:true})).toHaveText('4');
  await page.getByRole('button', {name:'Command Center', exact:true}).click();
  await page.getByLabel('Task', {exact:true}).fill('Refund my demo order');
  await page.getByRole('button', {name:'Run task', exact:true}).click();
  await expect(page.getByText('ALLOW', {exact:true})).toBeVisible();
  await page.getByLabel('Demo role').selectOption('junior');
  await page.getByLabel('Task', {exact:true}).fill('Attempt junior refund');
  await page.getByRole('button', {name:'Run task', exact:true}).click();
  await expect(page.getByText('Not executed', {exact:true})).toBeVisible();
  await page.getByRole('button', {name:'Audit Log', exact:true}).click();
  await page.getByLabel('Search audit records').fill('Attempt junior');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.getByRole('button', {name:'Detail', exact:true}).click();
  await expect(page.getByRole('heading', {name:'Record demo-006'})).toBeVisible();
  await page.getByRole('button', {name:'Policy Simulator', exact:true}).click();
  await page.getByLabel('Example amount (USD)').fill('501');
  await page.getByRole('button', {name:'Evaluate example'}).click();
  await expect(page.getByRole('status').getByText('DENY', {exact:true})).toBeVisible();
  await page.getByRole('button', {name:'Dashboard', exact:true}).click();
  await expect(page.getByLabel('Total actions', {exact:true})).toHaveText('6');
  await page.screenshot({path:'artifacts/dashboard-desktop.png', fullPage:true});
  await page.setViewportSize({width:390,height:844});
  for (const name of ['Dashboard','Command Center','Audit Log','Policy Simulator']) {
    await page.getByRole('button', {name,exact:true}).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.screenshot({path:'artifacts/simulator-mobile.png', fullPage:true});
  expect(errors).toEqual([]);
});
