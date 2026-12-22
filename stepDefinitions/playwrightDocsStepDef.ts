import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { UI_ASSERTION_TIMEOUT_MS } from '../constants/uiConstants';
import { PlaywrightDocsPage } from '../pageObjects/playwrightDocs';
import { logStep, verifyWithLog } from '../helpers/commonFunctions';

const { Given, When, Then } = createBdd();

Given('I open {string}', async ({ page, $testInfo }, urlName: string) => {
  await logStep($testInfo, 'I open', urlName);
  await new PlaywrightDocsPage(page).open(urlName);
});

When('I click the link named {string}', async ({ page, $testInfo }, name: string) => {
  await logStep($testInfo, 'I click the link named', name);
  await new PlaywrightDocsPage(page).clickLink(name);
});

Then('the page title contains {string}', async ({ page, $testInfo }, title: string) => {
  await logStep($testInfo, 'the page title contains', title);
  const docsPage = new PlaywrightDocsPage(page);
  const titlePattern = new RegExp(title);

  await verifyWithLog(
    $testInfo,
    'page title',
    `contains "${title}"`,
    () => docsPage.getTitle(),
    async () => {
      await expect(page).toHaveTitle(titlePattern, {
        timeout: UI_ASSERTION_TIMEOUT_MS,
      });
    }
  );
});
