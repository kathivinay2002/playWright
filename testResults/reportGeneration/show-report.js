const { existsSync, readdirSync } = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const reportsRoot = path.resolve('testResults/playwright-report');
const runNamePattern = /^\d{4}-\d{2}-\d{2}_(\d+)$/;

if (!existsSync(reportsRoot)) {
  throw new Error(`No Playwright reports found under ${reportsRoot}.`);
}

const runs = readdirSync(reportsRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && runNamePattern.test(entry.name))
  .map((entry) => {
    const [, index] = entry.name.match(runNamePattern);
    return { name: entry.name, index: Number(index) };
  })
  .sort((left, right) =>
    right.name.localeCompare(left.name, undefined, { numeric: true })
    || right.index - left.index
  );

const latestRun = runs.find((run) =>
  existsSync(path.join(reportsRoot, run.name, 'firstRun', 'firstRun.html'))
);
if (!latestRun) {
  throw new Error(`No completed Playwright HTML reports found under ${reportsRoot}.`);
}

const retryReport = path.join(reportsRoot, latestRun.name, 're-run', 'reRun.html');
const reportFile = existsSync(retryReport)
  ? retryReport
  : path.join(reportsRoot, latestRun.name, 'firstRun', 'firstRun.html');

if (process.argv.includes('--help') || process.argv.includes('--list')) {
  console.info(
    process.argv.includes('--list')
      ? `Latest report file: ${reportFile}`
      : 'Use `npm run report` to open the latest failed-scenario rerun report, or the latest first-run report if there was no rerun.'
  );
  process.exit(0);
}

const openCommand = process.platform === 'darwin'
  ? ['open', [reportFile]]
  : process.platform === 'win32'
    ? ['cmd', ['/c', 'start', '', reportFile]]
    : ['xdg-open', [reportFile]];
const result = spawnSync(openCommand[0], openCommand[1], { stdio: 'inherit' });

if (result.error) {
  throw result.error;
}

process.exit(result.status ?? 1);
