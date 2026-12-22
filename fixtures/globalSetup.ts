import { mkdir } from 'node:fs/promises';

export default async function globalSetup(): Promise<void> {
  const logDirectory = process.env.PLAYWRIGHT_LOG_DIRECTORY;
  const runName = process.env.PLAYWRIGHT_RUN_NAME;
  const reportDirectory = process.env.PLAYWRIGHT_HTML_OUTPUT_DIR;
  const summaryFilename = process.env.PLAYWRIGHT_SUMMARY_FILENAME;

  if (!logDirectory || !runName || !reportDirectory || !summaryFilename) {
    throw new Error(
      'Run tests with an npm test script so output directories are allocated before Playwright starts.'
    );
  }

  await Promise.all([
    mkdir(logDirectory, { recursive: true }),
    mkdir(reportDirectory, { recursive: true }),
  ]);
  console.info(`[LOGS] Saving test logs to ${logDirectory}`);
}
