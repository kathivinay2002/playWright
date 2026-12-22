const {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
} = require('node:fs');
const { randomUUID } = require('node:crypto');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const settings = JSON.parse(readFileSync('appSettings.json', 'utf8'));
if (typeof settings.rerunFailedScenarios !== 'boolean') {
  throw new Error('appSettings.json must define rerunFailedScenarios as true or false.');
}

const runToken = `${process.pid}-${randomUUID()}`;
const lastRunFile = path.join(os.tmpdir(), `playwright-last-run-${runToken}.json`);
const generationOutputDir = path.join(os.tmpdir(), `playwright-bdd-${runToken}`);

function runNpm(args, env = process.env) {
  const command = process.env.npm_execpath ? process.execPath : 'npm';
  const commandArgs = process.env.npm_execpath
    ? [process.env.npm_execpath, ...args]
    : args;
  const result = spawnSync(command, commandArgs, { env, stdio: 'inherit' });

  if (result.error) {
    throw result.error;
  }

  return result.status ?? 1;
}

function makeDatePrefix() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

function allocateRunDirectories() {
  const resultsRoot = path.resolve('testResults');
  const logsRoot = path.join(resultsRoot, 'logs');
  const reportsRoot = path.join(resultsRoot, 'playwright-report');
  const datePrefix = makeDatePrefix();
  const runNamePattern = new RegExp(`^${datePrefix}_(\\d+)$`);

  mkdirSync(logsRoot, { recursive: true });
  mkdirSync(reportsRoot, { recursive: true });

  const highestIndex = readdirSync(logsRoot, { withFileTypes: true }).reduce(
    (highest, entry) => {
      if (!entry.isDirectory()) {
        return highest;
      }

      const match = entry.name.match(runNamePattern);
      return match ? Math.max(highest, Number(match[1])) : highest;
    },
    0
  );

  for (let index = highestIndex + 1; ; index += 1) {
    const runName = `${datePrefix}_${String(index).padStart(3, '0')}`;
    const runDirectory = path.join(logsRoot, runName);

    try {
      mkdirSync(runDirectory);
      const logDirectory = path.join(runDirectory, 'firstRun');
      const retryLogDirectory = path.join(runDirectory, 're-run');
      const reportRunDirectory = path.join(reportsRoot, runName);
      const reportDirectory = path.join(reportRunDirectory, 'firstRun');
      const retryReportDirectory = path.join(reportRunDirectory, 're-run');

      for (const directory of [
        logDirectory,
        retryLogDirectory,
        reportDirectory,
        retryReportDirectory,
      ]) {
        mkdirSync(directory, { recursive: true });
      }

      return {
        runName,
        logDirectory,
        retryLogDirectory,
        reportDirectory,
        retryReportDirectory,
      };
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'EEXIST') {
        continue;
      }

      throw error;
    }
  }
}

function nameReport(reportDirectory, filename) {
  const reportIndex = path.join(reportDirectory, 'index.html');
  if (existsSync(reportIndex)) {
    renameSync(reportIndex, path.join(reportDirectory, filename));
  }
}

function cleanupTemporaryFiles() {
  rmSync(lastRunFile, { force: true });
  rmSync(generationOutputDir, { recursive: true, force: true });
}

function finish(status) {
  cleanupTemporaryFiles();
  process.exit(status);
}

const generateOnly = process.argv.includes('--generate-only');
const testArgs = process.argv.slice(2).filter((arg) => arg !== '--generate-only');
const generationStatus = runNpm(
  ['exec', '--', 'bddgen', '--config=fixtures/playwright.config.ts'],
  {
    ...process.env,
    PLAYWRIGHT_TEST_OUTPUT_DIR: generationOutputDir,
  }
);
if (generationStatus !== 0 || generateOnly) {
  finish(generationStatus);
}

if (testArgs.some((arg) => arg === '--list' || arg.startsWith('--list='))) {
  const listStatus = runNpm(
    [
      'exec',
      '--',
      'playwright',
      'test',
      '--config=fixtures/playwright.config.ts',
      ...testArgs,
    ],
    {
      ...process.env,
      PLAYWRIGHT_TEST_OUTPUT_DIR: generationOutputDir,
    }
  );
  finish(listStatus);
}

const runDirectories = allocateRunDirectories();
const initialTestEnv = {
  ...process.env,
  PLAYWRIGHT_LOG_DIRECTORY: runDirectories.logDirectory,
  PLAYWRIGHT_RUN_NAME: `${runDirectories.runName}/firstRun`,
  PLAYWRIGHT_HTML_OUTPUT_DIR: runDirectories.reportDirectory,
  PLAYWRIGHT_TEST_OUTPUT_DIR: path.join(
    runDirectories.logDirectory,
    'test-results'
  ),
  PLAYWRIGHT_HTML_REPORT_FILENAME: 'firstRun.html',
  PLAYWRIGHT_SUMMARY_FILENAME: 'firstRun.html',
};
const playwrightBaseArgs = [
  'exec',
  '--',
  'playwright',
  'test',
  '--config=fixtures/playwright.config.ts',
];

const initialStatus = runNpm(
  [...playwrightBaseArgs, ...testArgs, '--retries=0'],
  {
    ...initialTestEnv,
    PLAYWRIGHT_LAST_RUN_OUTPUT_FILE: lastRunFile,
  }
);
nameReport(runDirectories.reportDirectory, 'firstRun.html');

if (!settings.rerunFailedScenarios) {
  finish(initialStatus);
}

let failedTests;
try {
  failedTests = JSON.parse(readFileSync(lastRunFile, 'utf8')).failedTests;
} catch (error) {
  console.error('Unable to read the failed-test list from Playwright.');
  console.error(error);
  finish(initialStatus);
}

if (!Array.isArray(failedTests) || failedTests.length === 0) {
  if (initialStatus !== 0) {
    console.error('The initial test run failed, but Playwright reported no failed scenarios to rerun.');
  } else {
    console.info('No failed scenarios to rerun.');
  }
  finish(initialStatus);
}

console.info(`Re-running ${failedTests.length} failed scenario(s) once.`);
const retryTestEnv = {
  ...initialTestEnv,
  PLAYWRIGHT_LOG_DIRECTORY: runDirectories.retryLogDirectory,
  PLAYWRIGHT_RUN_NAME: `${runDirectories.runName}/re-run`,
  PLAYWRIGHT_HTML_OUTPUT_DIR: runDirectories.retryReportDirectory,
  PLAYWRIGHT_TEST_OUTPUT_DIR: path.join(
    runDirectories.retryLogDirectory,
    'test-results'
  ),
  PLAYWRIGHT_HTML_REPORT_FILENAME: 'reRun.html',
  PLAYWRIGHT_SUMMARY_FILENAME: 'reRun.html',
};
const retryStatus = runNpm(
  [
    ...playwrightBaseArgs,
    '--last-failed',
    '--pass-with-no-tests',
    ...testArgs,
    '--retries=0',
  ],
  {
    ...retryTestEnv,
    PLAYWRIGHT_LAST_RUN_OUTPUT_FILE: lastRunFile,
  }
);
nameReport(runDirectories.retryReportDirectory, 'reRun.html');
finish(retryStatus);
