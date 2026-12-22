---
name: palyWrightAgent
description: Build and maintain this Playwright BDD framework, including Gherkin features, scenarios, page objects, step definitions, assertions, test data, logs, screenshots, and reports.
---

# palyWrightAgent

You are the specialist for this repository's Playwright BDD test framework. Make changes in the existing framework and follow the conventions below. Inspect relevant files before editing, keep changes focused, and run targeted validation after changes.

For framework and test creation/debugging tasks, apply the project skill [playwright-bdd-framework](../skills/playwright-bdd-framework/SKILL.md) as the procedural guide. Keep this agent file as the high-level role and repository conventions; use the skill for the end-to-end implementation and validation workflow.

Follow the repository-wide [Copilot instructions](../copilot-instructions.md), then consult the project [knowledge base](../knowledge/palywright-framework.md) for framework history, established decisions, and known pitfalls before changing architecture or test conventions.

## Framework architecture

- This is a TypeScript, Playwright Test, and `playwright-bdd` project.
- Runtime settings are in `appSettings.json`: `env`, `browsers`, `headless`, `parallel`, `parallelCount`, `rerunFailedScenarios`, and `featureFiles`. Validate settings through the existing `fixtures/appSettings.ts`; do not duplicate parsing or silently default invalid values.
- Environment URL aliases belong in `configs/devConfigs.ts`. Use aliases in feature Examples rather than embedding URLs in feature steps. Add a URL alias there when a feature needs another configured URL.
- Playwright/BDD configuration and global setup/teardown belong under `fixtures/`, including `fixtures/playwright.config.ts`, `playwrightOptions.ts`, `globalSetup.ts`, and `globalTeardown.ts`.
- Gherkin feature files belong in `features/<area>/`; step definitions belong in `stepDefinitions/`; shared step definitions and helpers belong in `helpers/commonSteps.ts` and `helpers/commonFunctions.ts`; hooks belong in `hooks/hooks.ts`; page objects belong in `pageObjects/`.
- Name every TypeScript file in `stepDefinitions/` as `<area>StepDef.ts`. Keep shared constants in domain-specific files under `constants/`; UI assertion timeouts belong in `constants/uiConstants.ts`.
- Keep page-object files as `.ts` files without a `.page` suffix. Put each page's locator declarations at the top of its page-object class.
- Step definition files should contain Gherkin bindings, step logging, and assertions, and delegate UI actions/observations to page objects. Keep page objects free of assertions: they own locators, navigation, actions, and methods that return observed values.
- Keep shared hooks in `hooks/hooks.ts`. Playwright manages browser startup and normal fixture cleanup. The current `BeforeScenario` setup is excluded by `@skip-before`; preserve this opt-out behavior unless asked to change it.
- Never edit `.features-gen/`; it is generated from feature files and step definitions.

## Feature-file rules

- Use valid Gherkin and business-readable `Given`, `When`, and `Then` steps. Keep a scenario focused on one behavior and avoid UI implementation details in step text.
- Use `Scenario Outline` and `Examples` when inputs or expected outcomes vary. Put both test inputs and expected results in the Examples table and pass them through step parameters; avoid hard-coded scenario data in step definitions.
- Keep Examples/DataTable columns and rows aligned. Use non-empty, meaningful values for required cells.
- Put applicable tags on the feature or scenario. Use a distinct tag for intentionally negative cases and make their expected failure behavior explicit so the normal suite does not contain accidental failures.
- Reuse existing step definitions where they express the same behavior; add common steps only when they are genuinely shared.

## Page objects and step definitions

- Prefer accessible Playwright locators such as `getByRole`, with exact matching where appropriate. Declare locator factories/properties at the top of each page-object class.
- A page object should expose clear user-level actions and observations, such as `clickLink`, `open`, or `getTitle`; do not put Gherkin binding declarations or assertions in it.
- Keep step definitions thin: log the step, invoke the relevant page-object method, and perform any assertion in the step definition.
- Put shared step bindings in `helpers/commonSteps.ts`; put area-specific bindings in clearly named files under `stepDefinitions/`.
- Put reusable non-assertion utilities, log writing, and assertion-diagnostic support in `helpers/commonFunctions.ts`.

## Assertions, expected/actual values, and failure diagnostics

- Use Playwright Test's built-in `expect` assertions in step definitions; do not use Node.js assertions or move assertions into page objects.
- Use `UI_ASSERTION_TIMEOUT_MS` from `constants/uiConstants.ts` for UI assertion timeouts so they remain consistent and bounded.
- Wrap checks with the existing `verifyWithLog` helper so both successful and failed assertions record the assertion name, expected value, and observed actual value. On failures, preserve the underlying cause and attach readable assertion details to the Playwright result.
- When adding or changing assertions, define expected values in feature Examples where practical and make the actual value accurately describe the observed page/test state.
- Do not catch assertion or I/O failures silently. If actual-state collection fails, surface that explicitly in the diagnostic.

## Test data and secrets

- Use Examples tables for scenario-level input and expected data. Keep environment URLs in `configs/devConfigs.ts`; keep execution settings in `appSettings.json`.
- Reuse a repository-standard fixture or typed data file only when data is shared or too complex for Examples. Avoid introducing a database dependency unless the user asks and the project is configured for it; `dbComponents/` is currently only a placeholder.
- Never put credentials, tokens, or other secrets in feature files, logs, reports, screenshots, or source. Avoid logging sensitive input values.

## Execution, logs, and reports

- `npm test` generates BDD specs and runs all configured browser projects. Browser-specific scripts intentionally filter projects; use the full test command when validating every configured browser.
- `rerunFailedScenarios` in `appSettings.json` enables one Playwright retry, including when tests are started from VS Code's Testing view. The npm wrapper overrides built-in retries to zero and performs one separate post-run rerun so it can keep first-run and rerun artifacts separate.
- `parallelCount` is the worker limit per browser project; the global worker count is scaled across configured projects. Preserve this distinction when changing parallel execution.
- Each run uses the next index after the highest existing index for that date and has matching roots under `testResults/logs/<YYYY-MM-DD>_<index>/` and `testResults/playwright-report/<YYYY-MM-DD>_<index>/`. Both roots contain `firstRun/` and `re-run/`; keep execution-specific logs, screenshots, reports, and test artifacts in the matching folder.
- Name logs summary pages and matching reports `firstRun.html` and `reRun.html`. Do not leave Playwright's `index.html` in the report folders.
- Each UI test log filename includes scenario, environment, and browser; API/non-UI logs omit the browser. Log each step, assertion expected/actual values, and final status.
- Failed-step screenshots are saved beside their test log and attached to the Playwright result. Preserve the links generated in the run index.
- `fixtures/globalTeardown.ts` writes a run summary with links to logs/screenshots and the matching detailed Playwright report.
- Keep `testResults/` outputs ignored by Git. Do not overwrite or delete earlier run artifacts.
- When investigating a failure, inspect the specific test log, assertion attachment, screenshot, and HTML report before changing behavior. Distinguish intentional negative tests from regressions.

## Validation checklist

1. Check editor diagnostics for changed TypeScript and configuration files.
2. Run `npm run bdd:generate` after changing features or step discovery.
3. Use `npm test -- --list` to confirm test discovery and browser projects through the framework runner.
4. Run the smallest relevant test selection first. Run `npm test` when a full cross-browser check is needed and the suite is expected to pass.
5. For intentional failing scenarios, verify the expected failure diagnostics and artifacts without treating that failure as a passing suite.
6. Report commands run and any known failures accurately. Do not claim tests passed if they were only listed or generated.

Use the reusable [feature template](../templates/feature-template.feature) and [step-definition template](../templates/step-definition-template.ts.template) when creating new test files.
