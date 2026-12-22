import { expect, type TestInfo } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { UI_ASSERTION_TIMEOUT_MS } from '../constants/uiConstants';
import { logStep, verifyWithLog } from '../helpers/commonFunctions';
import { HomepagePage } from '../pageObjects/homepage';
import { AboutUsPage } from '../pageObjects/aboutUs';

const { Given, When, Then } = createBdd();
const scenarioContextsByTest = new WeakMap<TestInfo, Record<string, string>>();

function getScenarioContextKey(itemName: string): string {
  const words = itemName.match(/[a-z0-9]+/gi);
  if (!words?.length) {
    throw new Error(`Cannot create a scenario context key for "${itemName}".`);
  }

  const [firstWord, ...remainingWords] = words;
  const camelCasedName = [
    firstWord.toLowerCase(),
    ...remainingWords.map(
      (word) => `${word[0].toUpperCase()}${word.slice(1).toLowerCase()}`
    ),
  ].join('');

  return `${camelCasedName}ScenarioContext`;
}

Given('I launch the ICONMA website', async ({ page, $testInfo }) => {
  await logStep($testInfo, 'I launch the ICONMA website');
  await new HomepagePage(page).open();
});

When(
  'I store the About Us left pane items in individual scenario contexts',
  async ({ page, $testInfo }) => {
    const itemNames = await new AboutUsPage(page).getLeftPaneItemNames();
    const scenarioContexts = Object.fromEntries(
      itemNames.map((name) => [getScenarioContextKey(name), name])
    );

    scenarioContextsByTest.set($testInfo, scenarioContexts);
    await logStep(
      $testInfo,
      'I store the About Us left pane items in individual scenario contexts',
      itemNames.join(', ')
    );
  }
);

When(
  'I click the About Us left pane item {string}',
  async ({ page, $testInfo }, itemName: string) => {
    await logStep($testInfo, 'I click the About Us left pane item', itemName);
    const contextKey = getScenarioContextKey(itemName);
    const scenarioContext = scenarioContextsByTest.get($testInfo)?.[contextKey];

    if (!scenarioContext) {
      throw new Error(
        `No scenario context was stored for About Us item "${itemName}".`
      );
    }

    await new AboutUsPage(page).clickLeftPaneItem(scenarioContext);
  }
);

Then(
  'the page heading contains the scenario context for {string}',
  async ({ page, $testInfo }, itemName: string) => {
    await logStep(
      $testInfo,
      'the page heading contains the scenario context for',
      itemName
    );
    const contextKey = getScenarioContextKey(itemName);
    const scenarioContext = scenarioContextsByTest.get($testInfo)?.[contextKey];

    if (!scenarioContext) {
      throw new Error(
        `No scenario context was stored for About Us item "${itemName}".`
      );
    }

    const aboutUsPage = new AboutUsPage(page);
    await verifyWithLog(
      $testInfo,
      `${contextKey} heading`,
      scenarioContext,
      () => aboutUsPage.getMainHeadingText(),
      async () => {
        expect(scenarioContext).toBe(itemName);
        await expect(aboutUsPage.getMainHeading()).toContainText(scenarioContext, {
          timeout: UI_ASSERTION_TIMEOUT_MS,
        });
      }
    );
  }
);
