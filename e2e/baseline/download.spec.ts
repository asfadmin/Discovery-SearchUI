import { test, expect } from 'e2e/fixtures';
import { sentinel1Page } from 'e2e/helpers';

test('Add files to Download Queue', async ({ page }) => {
  await sentinel1Page(page);

  await page.getByRole('button', { name: 'Geographic Search' }).click();
  await page
    .getByRole('menuitem', { name: 'Baseline Baseline search' })
    .click();
  await page.getByRole('region', { name: 'Scene' }).getByLabel('Scene').click();
  await page
    .getByRole('region', { name: 'Scene' })
    .getByLabel('Scene')
    .fill(
      'S1A_IW_SLC__1SDV_20180616T210817_20180616T210845_022387_026C91_EDAA',
    );
  await page
    .locator('app-filters-dropdown')
    .getByRole('button', { name: 'Filters panel search button' })
    .click();

  const scenesListHeader = page.locator('app-scenes-list-header');
  const queueButton = scenesListHeader
    .locator('.list-button-group')
    .filter({ hasText: /QUEUE/i })
    .locator('mat-button-toggle.control-mat-button-toggle');
  await queueButton.click();

  const addToDownloadsMenuItem = page.getByRole('menuitem', {
    name: /Add \d+ Files to downloads/,
  });
  const menuText = (await addToDownloadsMenuItem.textContent()) ?? '';
  const fileCount = Number(
    menuText.match(/Add (\d+) Files to downloads/i)?.[1] ?? 0,
  );

  expect(fileCount).toBeGreaterThan(0);

  await addToDownloadsMenuItem.click();
  await page.getByRole('button', { name: 'Downloads' }).click();

  await expect(page.locator('.dl-subtitle')).toContainText(
    `${fileCount} Files`,
  );
});
