---
name: playwright-bdd-framework
description: Create or update this repository's Playwright BDD framework, Gherkin features and scenarios, page objects, step definitions, assertions, test data, logs, screenshots, and reports. Use when implementing or debugging automated UI tests in this project.
---

# Playwright BDD framework workflow

Use this skill when creating or changing framework code or tests in this repository. Follow the existing project architecture and preserve existing behavior unless the request explicitly changes it.

Follow the repository-wide [Copilot instructions](../../copilot-instructions.md) and consult the [project knowledge base](../../knowledge/palywright-framework.md) for prior decisions and known conditions.

## 1. Inspect before changing

1. Read the relevant feature files, step definitions, page objects, hooks, `appSettings.json`, and Playwright config.
2. Confirm current test discovery and browser configuration before moving or adding files.
3. Reuse an existing page object, step binding, helper, URL alias, or test-data pattern if it already covers the behavior.
4. Keep `.features-gen/` generated; never edit generated specs directly.

## 2. Create or extend a scenario

1. Use the [feature template](../../templates/feature-template.feature) and put the feature under `features/<area>/<name>.feature`.
2. Write a focused scenario in business language using `Given`, `When`, and `Then`.
3. Use a `Scenario Outline` and `Examples` table when the scenario has variable input or expected outcomes. Keep test inputs and expected results in the table and pass them through step arguments.
4. Use readable column names, valid non-empty values, and consistently aligned table rows.
5. Add the appropriate feature/scenario tag. Mark intentional negative cases with a distinct tag and assert their expected failure so the default suite does not fail accidentally.
6. Refer to configured URLs by alias in the Examples table; define aliases in `configs/devConfigs.ts`, not as hard-coded URLs in step code.

## 3. Implement with the project layers

- Add page-specific locators at the top of a class in `pageObjects/<page>.ts`. Use accessible role-based locators where possible.
- Keep page objects responsible for locators, navigation, user actions, and returning observed values. Do not put assertions or Gherkin binding declarations in page objects.
- Use the [step-definition template](../../templates/step-definition-template.ts.template) for area-specific bindings in `stepDefinitions/<area>StepDef.ts`; keep shared bindings in `helpers/commonSteps.ts`.
- Step definitions should log the step, invoke the relevant page-object action/observation, and perform assertions themselves.
- Use `helpers/commonFunctions.ts` for reusable logging, result paths, artifact paths, and assertion diagnostic support.
- Put hooks in `hooks/hooks.ts`. Preserve the existing `@skip-before` opt-out behavior unless the user asks to change it. Let Playwright manage browser fixture lifecycle.
- Put environment URLs in `configs/devConfigs.ts`, Playwright configuration, settings validation, and global setup/teardown under `fixtures/`, and execution choices in `appSettings.json`. Validate the existing supported values; do not silently accept invalid settings.

## 4. Add assertions and useful diagnostics

1. Use Playwright Test's built-in `expect` assertions in step definitions, not Node.js assertions.
2. Use `UI_ASSERTION_TIMEOUT_MS` from `constants/uiConstants.ts` for bounded UI assertion timeouts.
3. Obtain the actual value from a page-object observation or locator state, then call the shared `verifyWithLog` helper with a clear assertion name, expected value, actual-value reader, and assertion callback.
4. Ensure a failure records expected, actual, and the underlying cause in the test log and Playwright result attachment. Do not swallow assertion failures or diagnostic I/O errors.
5. Keep expected values in feature Examples whenever appropriate. Avoid logging credentials, tokens, or other sensitive test data.

## 5. Test data

- Prefer Examples tables for scenario-level input and expected data.
- For complex or reused data, follow an existing typed fixture/data-file pattern rather than scattering literals through step definitions.
- Do not add a database driver or assume `dbComponents/` is functional; it is currently a placeholder. Ask before adding external services or credentials.

## 6. Logs, screenshots, and reports

- Preserve matching run roots at `testResults/logs/<YYYY-MM-DD>_<index>/` and `testResults/playwright-report/<YYYY-MM-DD>_<index>/`; `testResults/reportGeneration/run-tests.js` allocates the next index after the highest existing index for that date.
- Keep first-run artifacts under each run's `firstRun/` folder and rerun artifacts under `re-run/`. Name summary HTML files `firstRun.html` and `reRun.html` respectively.
- Use `appSettings.json`'s `includeTags` array to select tests by tag; an empty array includes all tags. Use `excludeTags` to omit matching tags independently of `includeTags`, including when `includeTags` is empty. Use `rerunFailedScenarios` to enable or disable one retry of failed scenarios, including when started from VS Code's Testing view. The npm scripts preserve separate first-run and rerun artifacts through their post-run orchestration.
- `featureFiles` accepts one glob string or an array of glob strings when selecting multiple feature files.
- Each test gets a log containing step messages, assertion expected/actual details, and final status. UI filenames include scenario, environment, and browser; API/non-UI filenames omit browser.
- On a failed UI scenario, save the screenshot next to its log, attach it to the Playwright result, and record its filename in the log.
- Preserve `fixtures/globalTeardown.ts` report generation: `firstRun.html` and `reRun.html` link to the corresponding detailed Playwright reports, logs, and screenshots. Name each detailed report `firstRun.html` or `reRun.html`; do not leave an `index.html` in the `firstRun/` or `re-run/` report folder.
- Keep generated test results ignored by Git and preserve prior runs; do not clean or overwrite old run folders.

## 7. Validate and report

1. Check diagnostics for changed TypeScript/configuration files.
2. Run `npm run bdd:generate` after changing feature files, step definitions, or BDD discovery.
3. Run `npm test -- --list` to verify test discovery and browser projects through the framework runner.
4. Run the smallest relevant test selection. Run `npm test` for a full configured cross-browser validation when the suite is expected to pass.
5. Browser-specific scripts intentionally filter projects. Use the unfiltered command to test every configured browser. `parallelCount` is the worker limit per browser project.
6. For intentional negative tests, validate the expected failure output and artifacts separately; distinguish them from regressions.
7. Summarize changed files, commands run, pass/fail results, and any checks not run. Never describe discovery/listing as a test pass.
