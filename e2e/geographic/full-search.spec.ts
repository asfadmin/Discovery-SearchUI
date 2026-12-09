import { test, expect } from 'e2e/fixtures';
import { waitForASFAPIResponse, sentinel1Page } from 'e2e/helpers';

[
  { menuSelector: 'NISAR (Validated) NISAR', expected: 'NISAR' },
  { menuSelector: 'S1 Burst', expected: 'S1 Burst' },
  { menuSelector: 'OPERA-S1 Sentinel-1 RTC', expected: 'OPERA-S1' },
  { menuSelector: 'TROPO The Troposphere Zenith', expected: 'TROPO' },
  { menuSelector: 'ALOS-2', expected: 'ALOS-2' },
  { menuSelector: 'ALOS PALSAR', expected: 'ALOS PALSAR' },
  { menuSelector: 'ALOS AVNIR-2', expected: 'ALOS AVNIR' },
  { menuSelector: 'SIR-C', expected: 'SIR-C' },
  { menuSelector: 'ARIA S1 GUNW', expected: 'ARIA S1 GUNW' },
  { menuSelector: 'SMAP', expected: 'SMAP' },
  { menuSelector: 'UAVSAR', expected: 'UAVSAR' },
  { menuSelector: 'SEASAT', expected: 'SEASAT' },
].forEach(({ menuSelector, expected }) => {
  test(`Validate available dataset: ${expected}`, async ({ page }) => {
    await sentinel1Page(page);

    await page.getByRole('button', { name: 'Sentinel-' }).click();
    await page.getByRole('menuitem', { name: menuSelector }).click();
    const searchResponse = waitForASFAPIResponse(page);
    await page
      .locator('app-dataset-header')
      .locator('app-search-button')
      .getByRole('button', { name: 'SEARCH' })
      .click();
    await searchResponse;
    await expect(page.locator('mat-card-header')).toContainText(expected);
  });
});
