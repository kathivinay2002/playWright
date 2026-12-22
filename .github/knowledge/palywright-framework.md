# palyWrightAgent knowledge base

This is the project-specific reference for `palyWrightAgent`. It records the current framework shape and decisions made while building it. The agent and its `playwright-bdd-framework` skill should consult this file before changing project conventions.

## Current framework

- **Stack:** TypeScript, Playwright Test, and `playwright-bdd`.
- **Settings:** `appSettings.json` selects the environment, browser projects, headed/headless mode, parallel execution, worker count per project, tags to include/exclude, whether to rerun failed scenarios once after the first run, and feature globs. `fixtures/appSettings.ts` validates and exports these values.
- **URLs:** `configs/devConfigs.ts` stores URL aliases such as `iconma` and `playwrightDocs`. Feature Examples use aliases, and step/page-object code resolves the aliases.
- **Playwright/BDD configuration:** `fixtures/playwright.config.ts`, `playwrightOptions.ts`, `globalSetup.ts`, and `globalTeardown.ts` configure discovery, execution, and results. `configs/` contains only `devConfigs.ts`.
- **BDD config:** `fixtures/playwright.config.ts` discovers features and loads step definitions and hooks. `.features-gen/` contains generated tests and must not be edited manually.
- **Page objects:** `pageObjects/*.ts`; each page object owns its locators, navigation/actions, and value-reading methods. Locator declarations are near the top of each class. Do not put assertions in page objects.
- **Step definitions:** area-specific definitions are under `stepDefinitions/` with `<area>StepDef.ts` filenames; shared definitions are in `helpers/commonSteps.ts`. Bindings stay thin, call page-object methods, log the step, and assert there.
- **Constants:** store constants in domain-specific modules under `constants/`; UI assertion timeout is `constants/uiConstants.ts`.
- **Shared helpers:** `helpers/commonFunctions.ts` provides step/result logging and expected-versus-actual diagnostics.
- **Hooks:** `hooks/hooks.ts`. The current `BeforeScenario` setup is opt-out through `@skip-before`; Playwright owns browser fixture lifecycle.
- **Playwright execution setup:** `fixtures/playwrightOptions.ts` maps `browsers` to Playwright projects. `parallelCount` limits workers per browser project; the global worker count scales across configured projects.
- **Generated outputs:** each run gets matching `testResults/logs/<YYYY-MM-DD>_<index>/` and `testResults/playwright-report/<YYYY-MM-DD>_<index>/` roots, using the next index after the highest existing index for that date. Both roots have `firstRun/` and `re-run/` folders. Logs contain test output, logs, screenshots, and summary pages named `firstRun.html` or `reRun.html`; report folders contain detailed Playwright reports named `firstRun.html` or `reRun.html`, without an `index.html`.

## Established authoring rules

### Features and scenarios

- Store features under `features/<area>/<name>.feature`.
- Use focused, business-readable `Given`/`When`/`Then` scenarios.
- Use `Scenario Outline` and an `Examples` table for varied input and expected outcomes. Keep required cells meaningful and table columns aligned.
- Put expected values in feature data when practical. Do not hard-code scenario-specific data in step definitions.
- Use configured URL aliases in Examples, not literal URLs inside step definitions.
- Tag features/scenarios according to purpose. Mark intentional negative tests distinctly and assert the expected negative outcome so they do not become accidental suite failures.

### Assertions and diagnostics

- Use Playwright Test's built-in `expect` assertions in step definitions. Do not use Node.js assertions or assert from page objects.
- Use `UI_ASSERTION_TIMEOUT_MS` from `constants/uiConstants.ts` for bounded UI assertion timeouts.
- Use `verifyWithLog` so expected value, observed actual value, and failure cause are written to the log and attached to the Playwright result.
- Do not suppress assertion, screenshot, report, or file-writing errors.
- Do not place credentials or other sensitive values in feature data, logs, screenshots, or reports.

### Results and debugging

- Each test log records executed steps, assertion expected/actual values, and final status. Reruns have a separate `re-run/` folder and report.
- UI logs include scenario, environment, and browser in the filename. Non-UI/API logs omit browser.
- A failed UI scenario saves a screenshot beside its log, attaches it to the Playwright result, and links it from the per-run summary HTML.
- Do not overwrite or delete earlier result folders when creating a new run.
- When diagnosing a failure, inspect the test log, assertion-details attachment, saved screenshot, and the detailed HTML report.

## Useful commands

Run commands from the `playWright/` project directory:

```sh
npm run bdd:generate
npm test -- --list
npm run report
npm test
```

`npm run bdd:generate` generates BDD specs through the shared runner. `npm test` runs all configured browser projects and allocates matching date/index output roots through `testResults/reportGeneration/run-tests.js`. Set `featureFiles` to one glob string or an array of glob strings, for example `["../features/iconma/aboutUs.feature", "../features/playwright-docs/getting-started.feature"]`. Set `includeTags` in `appSettings.json` to an array such as `["@iconma"]` to run tests carrying any listed tag; an empty array includes all tags. Set `excludeTags` to omit tests carrying any listed tag, even when `includeTags` is empty. Set `rerunFailedScenarios` to `true` to retry failed scenarios once, including runs started from VS Code's Testing view. The npm scripts keep their separate post-run rerun and reports. Browser-specific scripts intentionally filter projects; use the unfiltered command for cross-browser verification.

## Known lessons from prior work

- `test:chromium` and similar browser-specific scripts override the full browser list; use `npm test` when WebKit, Chromium, and Firefox must all execute.
- If an assertion wait is unbounded, a missing element may only fail at the overall test timeout and leave no readable actual value. Keep assertion waits finite so diagnostics and screenshots can be captured while the page is available.
- The HTML report folder is set per execution by `PLAYWRIGHT_HTML_OUTPUT_DIR`. Keep it aligned with the run ID, `firstRun/` or `re-run/`, and the links in the matching summary.
- The workspace-level `.vscode/` settings/tasks are outside the `playWright/` project folder. Do not create a second project `.vscode/` folder without a specific need.
- Existing scenarios named “failed scenario” intentionally use incorrect expected heading values for failure-diagnostics testing. Preserve or change them only when requested, and distinguish them from normal passing-suite validation.
- `dbComponents/` is only a placeholder. Do not assume a database driver, schema, connection, or credentials exist.
