import { test, expect } from 'e2e/fixtures';
import { loggedInSentinel1Page, waitForASFAPIResponse } from 'e2e/helpers';

test('SBAS: Saved Search', { tag: ['@auth', '@visual'] }, async ({ page }) => {
  const loggedInPage = await loggedInSentinel1Page(page);
  await loggedInPage.getByRole('button', { name: 'Geographic Search' }).click();
  await loggedInPage
    .getByRole('menuitem', { name: 'SBAS SBAS search provides' })
    .click();

  await loggedInPage
    .getByRole('region', { name: 'Scene' })
    .getByLabel('Scene')
    .fill(
      'S1B_IW_SLC__1SDV_20210704T135937_20210704T140004_027645_034CB0_4B2C',
    );
  const searchResponse = waitForASFAPIResponse(loggedInPage);
  await loggedInPage
    .locator('app-filters-dropdown')
    .getByRole('button', { name: 'Filters panel search button' })
    .click();
  await searchResponse;
  await loggedInPage
    .locator('app-baseline-header app-search-button .arrow-button-toggle')
    .click();
  await loggedInPage.getByRole('menuitem', { name: 'Saved Searches' }).click();
  await loggedInPage.getByRole('menuitem', { name: 'Save Search' }).click();

  await loggedInPage
    .getByRole('textbox', { name: 'Save Search Name' })
    .fill('test');
  await loggedInPage.getByRole('button', { name: 'Save Search' }).click();
  await loggedInPage.getByText('keyboard_arrow_right').click();
  await expect(loggedInPage.locator('app-sbas-search-filters')).toContainText(
    'Reference: S1B_IW_SLC__1SDV_20210704T135937_20210704T140004_027645_034CB0_4B2C',
  );
  await expect(loggedInPage).toHaveScreenshot();
});
