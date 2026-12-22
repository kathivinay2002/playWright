import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { UI_ASSERTION_TIMEOUT_MS } from '../constants/uiConstants';
import { BasePage } from '../pageObjects/base';
import { logStep, verifyWithLog } from './commonFunctions';

const { Then } = createBdd();

Then('the URL path is {string}', async ({ page, $testInfo }, expectedPath: string) => {
  await logStep($testInfo, 'the URL path is', expectedPath);
  const currentPage = new BasePage(page);

  await verifyWithLog(
    $testInfo,
    'URL path',
    expectedPath,
    async () => currentPage.getPathname(),
    async () => {
      await expect(page).toHaveURL(
        (url) => url.pathname === expectedPath,
        { timeout: UI_ASSERTION_TIMEOUT_MS }
      );
    }
  );
});

Then('I see a heading named {string}', async ({ page, $testInfo }, name: string) => {
  await logStep($testInfo, 'I see a heading named', name);
  const heading = new BasePage(page).getHeading(name);

  await verifyWithLog(
    $testInfo,
    'heading visibility',
    `"${name}" visible`,
    async () => {
      const count = await heading.count();
      if (count === 0) {
        return 'not found';
      }

      return (await heading.first().isVisible()) ? 'visible' : 'not visible';
    },
    async () => {
      await expect(heading).toBeVisible({ timeout: UI_ASSERTION_TIMEOUT_MS });
    }
  );
});
