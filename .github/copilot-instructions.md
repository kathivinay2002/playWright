# Copilot instructions

These instructions apply to all Copilot work in this Playwright BDD project.

## Project layout

- Keep environment URL aliases in `configs/devConfigs.ts`; Playwright configuration, settings validation, and global setup/teardown belong in `fixtures/`.
- Store shared constants in domain-specific files under `constants/`. Use `UI_ASSERTION_TIMEOUT_MS` from `constants/uiConstants.ts` for UI assertion timeouts.
- Put features in `features/<area>/`, area-specific step definitions in `stepDefinitions/<area>StepDef.ts`, shared step bindings and helpers in `helpers/`, hooks in `hooks/hooks.ts`, and page objects in `pageObjects/`.
- Use `.github/templates/feature-template.feature` and `.github/templates/step-definition-template.ts.template` as starting points for new tests.
- Read the [project agent](agents/palyWrightAgent.agent.md), [framework skill](skills/playwright-bdd-framework/SKILL.md), and [knowledge base](knowledge/palywright-framework.md) for role-specific conventions, implementation workflow, and project history.

## Test authoring

- Keep feature steps business-readable; use Examples tables for scenario inputs and expected values when practical.
- Keep page objects responsible for locators, UI actions, and observations. Keep Gherkin bindings, step logging, and Playwright `expect` assertions in step definitions.
- Wrap assertions with `verifyWithLog` so expected/actual details remain available in logs and Playwright results.
- Never edit `.features-gen/`; it is generated from features and step definitions.
- Preserve existing logs, screenshots, and reports under `testResults/`; new runs use the next date index after the highest existing index. Keep rerun artifacts inside the original run's `re-run/` folder and do not overwrite or delete earlier runs.
- Use `includeTags` in `appSettings.json` to select tests by tag; an empty array includes all tags. Use `excludeTags` to omit matching tags independently of `includeTags`.
- `featureFiles` in `appSettings.json` accepts one glob string or an array of glob strings to select multiple feature files.
- Never put credentials or other secrets in features, logs, screenshots, reports, or source.

## Validation

- Run commands from the `playWright/` project root.
- Use `npm run bdd:generate` after changing feature files, step definitions, or test discovery.
- Use `npm test -- --list` to check test discovery through the framework runner.
- Run the smallest relevant test selection first; use `npm test` for a full configured cross-browser run when appropriate.
- The `rerunFailedScenarios` boolean in `appSettings.json` enables one failed-test retry, including in VS Code's Testing view. The npm test scripts invoke `testResults/reportGeneration/run-tests.js` and keep their separate post-run rerun artifacts; use them to validate that orchestration.
