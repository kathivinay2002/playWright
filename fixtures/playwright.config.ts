import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { appSettings } from './appSettings';
import { playwrightOptions } from './playwrightOptions';

const testDir = defineBddConfig({
  features: appSettings.featureFiles,
  featuresRoot: '..',
  steps: [
    '../stepDefinitions/**/*.ts',
    '../helpers/commonSteps.ts',
    '../hooks/hooks.ts',
  ],
  outputDir: '../.features-gen',
});

const testOutputDirectory = process.env.PLAYWRIGHT_TEST_OUTPUT_DIR
  ?? resolve(
    __dirname,
    '../testResults/vscode-testing',
    `${Date.now()}-${process.pid}`,
    'test-results'
  );
const runDirectory = resolve(testOutputDirectory, '..');

process.env.PLAYWRIGHT_TEST_OUTPUT_DIR ??= testOutputDirectory;
process.env.PLAYWRIGHT_LOG_DIRECTORY ??= resolve(runDirectory, 'logs');
process.env.PLAYWRIGHT_RUN_NAME ??= `VS Code Testing ${new Date().toISOString()}`;
process.env.PLAYWRIGHT_HTML_OUTPUT_DIR ??= resolve(runDirectory, 'report');
process.env.PLAYWRIGHT_SUMMARY_FILENAME ??= 'run.html';
process.env.PLAYWRIGHT_HTML_REPORT_FILENAME ??= 'index.html';

export default defineConfig({
  ...playwrightOptions,
  testDir,
  outputDir: testOutputDirectory,
});
