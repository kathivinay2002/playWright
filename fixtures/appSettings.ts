import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type EnvironmentName = 'Dev';
export type BrowserName = 'Chromium' | 'Firefox' | 'WebKit';

interface AppSettings {
  env: EnvironmentName;
  browsers: BrowserName[];
  headless: boolean;
  parallel: boolean;
  parallelCount: number;
  rerunFailedScenarios: boolean;
  includeTags: string[];
  excludeTags: string[];
  featureFiles: string | string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEnvironmentName(value: unknown): value is EnvironmentName {
  return value === 'Dev';
}

function isBrowserName(value: unknown): value is BrowserName {
  return value === 'Chromium' || value === 'Firefox' || value === 'WebKit';
}

function isBrowserNames(value: unknown): value is BrowserName[] {
  return Array.isArray(value) && value.length > 0 && value.every(isBrowserName);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function isTagName(value: unknown): value is string {
  return typeof value === 'string' && /^@[a-zA-Z0-9_-]+$/.test(value);
}

function isTagNames(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isTagName);
}

function isFeatureFiles(value: unknown): value is string | string[] {
  const isNonEmptyGlob = (glob: unknown): glob is string =>
    typeof glob === 'string' && glob.trim().length > 0;

  return isNonEmptyGlob(value)
    || (Array.isArray(value) && value.length > 0 && value.every(isNonEmptyGlob));
}

const settingsPath = resolve(__dirname, '../appSettings.json');
const parsedSettings: unknown = JSON.parse(readFileSync(settingsPath, 'utf8'));

if (
  !isRecord(parsedSettings) ||
  !isEnvironmentName(parsedSettings.env) ||
  !isBrowserNames(parsedSettings.browsers) ||
  typeof parsedSettings.headless !== 'boolean' ||
  typeof parsedSettings.parallel !== 'boolean' ||
  !isPositiveInteger(parsedSettings.parallelCount) ||
  typeof parsedSettings.rerunFailedScenarios !== 'boolean' ||
  !isTagNames(parsedSettings.includeTags) ||
  !isTagNames(parsedSettings.excludeTags) ||
  !isFeatureFiles(parsedSettings.featureFiles)
) {
  throw new Error(
    `Invalid app settings in ${settingsPath}. Set env to "Dev", browsers to a non-empty array containing "Chromium", "Firefox", or "WebKit", headless, parallel, and rerunFailedScenarios to true or false, parallelCount to a positive integer, includeTags and excludeTags to arrays of @tag names, and featureFiles to a non-empty glob or array of non-empty globs.`
  );
}

export const appSettings: AppSettings = {
  env: parsedSettings.env,
  browsers: parsedSettings.browsers,
  headless: parsedSettings.headless,
  parallel: parsedSettings.parallel,
  parallelCount: parsedSettings.parallelCount,
  rerunFailedScenarios: parsedSettings.rerunFailedScenarios,
  includeTags: parsedSettings.includeTags,
  excludeTags: parsedSettings.excludeTags,
  featureFiles: parsedSettings.featureFiles,
};
