import { mkdir } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { createBdd } from 'playwright-bdd';
import { HomepagePage } from '../pageObjects/homepage';
import {
  getTestLogFilePath,
  logTestArtifact,
  logTestResult,
} from '../helpers/commonFunctions';

const { BeforeScenario, AfterScenario } = createBdd();

BeforeScenario({ tags: 'not @skip-before' }, async ({ page }) => {
  await new HomepagePage(page).open();
});

AfterScenario(async ({ page, $testInfo }) => {
  try {
    await logTestResult($testInfo);
    if ($testInfo.status === 'failed') {
      const logFilePath = getTestLogFilePath($testInfo);
      const screenshotPath = logFilePath.replace(/\.log$/, '-failed-step.png');

      await mkdir(dirname(screenshotPath), { recursive: true });
      await page.screenshot({ path: screenshotPath, fullPage: true });
      await $testInfo.attach('Failed step screenshot', {
        path: screenshotPath,
        contentType: 'image/png',
      });
      await logTestArtifact(
        $testInfo,
        'Failed step screenshot',
        basename(screenshotPath)
      );
    }
  } finally {
    if (!page.isClosed()) {
      await page.close();
    }
  }
});
