/// <reference types="node" />

import { devices, type PlaywrightTestConfig } from '@playwright/test';
import { appSettings } from './appSettings';
import { devConfigs } from '../configs/devConfigs';

const browserProjects = {
  Chromium: {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
  },
  Firefox: {
    name: 'firefox',
    use: { ...devices['Desktop Firefox'] },
  },
  WebKit: {
    name: 'webkit',
    use: { ...devices['Desktop Safari'] },
  },
} as const;

const workersPerProject = appSettings.parallel ? appSettings.parallelCount : 1;
const projects = appSettings.browsers.map((browser) => ({
  ...browserProjects[browser],
  workers: workersPerProject,
}));

export const playwrightOptions = {
  globalSetup: './globalSetup.ts',
  globalTeardown: './globalTeardown.ts',
  fullyParallel: appSettings.parallel,
  forbidOnly: !!process.env.CI,
  retries: appSettings.rerunFailedScenarios ? 1 : 0,
  workers: workersPerProject * projects.length,
  grep: appSettings.includeTags.length > 0
    ? appSettings.includeTags.map((tag) => new RegExp(tag))
    : undefined,
  grepInvert: appSettings.excludeTags.length > 0
    ? appSettings.excludeTags.map((tag) => new RegExp(tag))
    : undefined,
  reporter: [['html', { outputFolder: '../testResults/playwright-report' }]],
  use: {
    baseURL: devConfigs.urls.iconma,
    headless: appSettings.headless,
    trace: 'on-first-retry',
  },
  projects,
} satisfies PlaywrightTestConfig;
