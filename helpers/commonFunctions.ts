/// <reference types="node" />

import { appendFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { TestInfo } from '@playwright/test';
import { appSettings } from '../fixtures/appSettings';

const uiBrowsers = new Set(['chromium', 'firefox', 'webkit']);

function getUiBrowserName(testInfo: TestInfo): string | undefined {
  const projectBrowser = testInfo.project.use.browserName ?? testInfo.project.name;
  const normalizedBrowser = projectBrowser.toLowerCase();

  return uiBrowsers.has(normalizedBrowser) ? normalizedBrowser : undefined;
}

export function getTestLogFilePath(testInfo: TestInfo): string {
  const logDirectory = process.env.PLAYWRIGHT_LOG_DIRECTORY;
  if (!logDirectory) {
    throw new Error('PLAYWRIGHT_LOG_DIRECTORY was not set by Playwright global setup.');
  }

  const scenarioName = testInfo.titlePath.at(-2) ?? testInfo.title;
  const browserName = getUiBrowserName(testInfo);
  const fileName = [scenarioName, appSettings.env, browserName]
    .filter(Boolean)
    .join('_')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 120);
  const testId = testInfo.testId.replace(/[^a-zA-Z0-9]/g, '').slice(-12);
  const retrySuffix = testInfo.retry > 0 ? `_retry_${testInfo.retry}` : '';

  return resolve(logDirectory, `${fileName}_${testId}${retrySuffix}.log`);
}

async function appendTestLog(testInfo: TestInfo, message: string): Promise<void> {
  const filePath = getTestLogFilePath(testInfo);
  await mkdir(dirname(filePath), { recursive: true });
  await appendFile(filePath, `${new Date().toISOString()} ${message}\n`, 'utf8');
}

export async function logTestArtifact(
  testInfo: TestInfo,
  artifactName: string,
  artifactPath: string
): Promise<void> {
  await appendTestLog(testInfo, `[ARTIFACT] ${artifactName}: ${artifactPath}`);
}

export async function logStep(
  testInfo: TestInfo,
  stepName: string,
  parameter?: string
): Promise<void> {
  const details = parameter === undefined ? '' : `: ${parameter}`;
  const message = `[STEP] ${stepName}${details}`;
  console.info(message);
  await appendTestLog(testInfo, message);
}

export async function verifyWithLog(
  testInfo: TestInfo,
  assertionName: string,
  expected: string,
  getActual: () => Promise<string>,
  verify: () => Promise<void>
): Promise<void> {
  try {
    await verify();
  } catch (error) {
    let actual: string;
    try {
      actual = await getActual();
    } catch (actualError) {
      const actualErrorMessage =
        actualError instanceof Error ? actualError.message : String(actualError);
      actual = `unavailable (${actualErrorMessage})`;
    }
    const errorMessage = error instanceof Error ? error.message : String(error);
    const diagnostic = [
      `Assertion failed: ${assertionName}`,
      `Expected: ${JSON.stringify(expected)}`,
      `Actual: ${JSON.stringify(actual)}`,
      `Cause: ${errorMessage}`,
    ].join('\n');

    await appendTestLog(testInfo, `[ASSERTION FAILED]\n${diagnostic}`);
    await testInfo.attach('assertion-details', {
      body: diagnostic,
      contentType: 'text/plain',
    });

    const diagnosticError = new Error(diagnostic);
    diagnosticError.name = 'AssertionDiagnosticError';
    throw diagnosticError;
  }

  const actual = await getActual();
  await appendTestLog(
    testInfo,
    `[ASSERTION PASSED] ${assertionName} | expected=${JSON.stringify(expected)} | actual=${JSON.stringify(actual)}`
  );
}

export async function logTestResult(testInfo: TestInfo): Promise<void> {
  await appendTestLog(
    testInfo,
    `[TEST ${testInfo.status ?? 'unknown'}] ${testInfo.title}`
  );
}
