import { createBdd } from 'playwright-bdd';
import { HomepagePage } from '../pageObjects/homepage';
import { logStep } from '../helpers/commonFunctions';

const { When } = createBdd();

When(
  'I click the homepage card named {string}',
  async ({ page, $testInfo }, name: string) => {
    await logStep($testInfo, 'I click the homepage card named', name);
    await new HomepagePage(page).clickCard(name);
  }
);
