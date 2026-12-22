/// <reference types="node" />

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, relative, resolve, sep } from 'node:path';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function globalTeardown(): Promise<void> {
  const logDirectory = process.env.PLAYWRIGHT_LOG_DIRECTORY;
  const runName = process.env.PLAYWRIGHT_RUN_NAME;
  const reportDirectory = process.env.PLAYWRIGHT_HTML_OUTPUT_DIR;
  const summaryFilename = process.env.PLAYWRIGHT_SUMMARY_FILENAME;
  if (!logDirectory || !runName || !reportDirectory || !summaryFilename) {
    throw new Error('Playwright run output directories were not set by global setup.');
  }
  const reportFilename =
    process.env.PLAYWRIGHT_HTML_REPORT_FILENAME ?? summaryFilename;

  const entries = await readdir(logDirectory, { withFileTypes: true });
  const logFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.log'))
    .map((entry) => entry.name)
    .sort();

  const rows = await Promise.all(
    logFiles.map(async (logFile) => {
      const contents = await readFile(resolve(logDirectory, logFile), 'utf8');
      const result = contents.match(/\[TEST (passed|failed|timedOut|skipped)\]/)?.[1]
        ?? 'unknown';
      const screenshotFile = logFile.replace(/\.log$/, '-failed-step.png');
      const screenshotExists = entries.some(
        (entry) => entry.isFile() && entry.name === screenshotFile
      );
      const screenshotLink = screenshotExists
        ? `<a href="${encodeURIComponent(screenshotFile)}">View screenshot</a>`
        : '—';

      return `<tr><td>${escapeHtml(basename(logFile, '.log'))}</td><td>${escapeHtml(result)}</td><td><a href="${encodeURIComponent(logFile)}">View log</a></td><td>${screenshotLink}</td></tr>`;
    })
  );

  const reportPath = relative(
    logDirectory,
    resolve(reportDirectory, reportFilename)
  )
    .split(sep)
    .map(encodeURIComponent)
    .join('/');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Playwright run ${escapeHtml(runName)}</title>
  <style>
    body { font: 14px system-ui, sans-serif; margin: 2rem; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ccc; padding: .6rem; text-align: left; }
    th { background: #f3f3f3; }
  </style>
</head>
<body>
  <h1>Playwright run ${escapeHtml(runName)}</h1>
  <p><a href="${reportPath}">Open detailed Playwright HTML report</a></p>
  <table>
    <thead><tr><th>Scenario / browser</th><th>Result</th><th>Log</th><th>Failed-step screenshot</th></tr></thead>
    <tbody>${rows.join('\n')}</tbody>
  </table>
</body>
</html>
`;

  const summaryPath = resolve(logDirectory, summaryFilename);
  await writeFile(summaryPath, html, 'utf8');
  console.info(`[REPORT] Run summary saved to ${summaryPath}`);
}
