---
applyTo: '**'
---
# Coding and Framework Standards

## Folder and File Organization

- `/src/pages`: Contains Page Object Model classes grouped by feature or scenario.
- `/src/components`: Reusable UI components/widgets for modularity.
- `/src/api`: API service/helper classes to encapsulate REST endpoints; used by API and E2E tests.
- `/src/utils`:
  - `uiActions.ts`: Common UI interaction helpers (click, hover, wait).
  - `commonUtils.ts`: General-purpose utility functions.
  - `testDataManager.ts`: Manages access and transformations of test data.
  - `users.ts`: Role-based user management system for login credentials.
  - `resources.ts`: Holds static values, file references, and constants.
- `/config`: All environment-specific configuration files (URLs, credentials, timeouts).
- `/test-data`: Test data files (JSON, templates, documents) organized by test case.
- `/tests/features`: Gherkin feature files outlining BDD scenarios.
- `/tests/steps`: Step definition implementations linking Gherkin to Playwright tests and MCP-generated methods.
- `/tests/ui`, `/tests/api`, `/tests/e2e`: Separate test spec folders for better organization.

## Coding Practices

- All tests MUST be written in Cucumber BDD style with meaningful Gherkin scenarios.
- MCP-generated UI scripts live in `/src/pages`; manual modifications limited to extensions or utilities.
- Page and API classes expose only reusable methods; assertions MUST be in test specs or step defs.
- Do not declare page-specific interfaces to describe selectors or data—reuse global types or define members directly within the class.
- Avoid creating page-specific interfaces for test data objects; consume the shared test-data types or narrow them inline when needed.
- Strict TypeScript typing and linting exercised throughout the codebase.
- Use async/await consistently for asynchronous operations.
- Tests must be isolated and able to run independently and in parallel.

## Environment & Test Data Management

- All environments’ config details live under `/config` and are dynamically loaded based on the selected execution environment.
- Test data centralization in `/test-data` enables reusability and reduces duplication for non-sensitive data (products, companies, templates).
- `testDataManager.ts` in `/src/utils` provides clean APIs for accessing and transforming test data.
- **Security Best Practice**: Never store sensitive credentials (passwords, API keys, tokens) in test data JSON files.

## Utilities & Resources

- Keep UI action helpers (wait, click, hover) in `uiActions.ts`.
- General helpers go to `commonUtils.ts`.
- `resources.ts` for constants or static assets to avoid magic values.

**Locator Strategy**:
- Prefer `getByRole()` selectors
- Use `getByText()` for unique text elements
- Fallback to `locator()` with CSS/XPath only when necessary
- Store locators as `private readonly` class properties
- Avoid using placeholder attributes when defining selectors; rely on role-, label-, or data-attribute-based locators for stability.
- Do not rely on `defaultLoaderSelectors`; confirm navigation by waiting on reliable, page-specific elements instead.

## MCP Usage Guidelines

- Regenerate scripts with care to avoid overwriting manual customizations.
- Document any MCP script extensions clearly for team visibility.
- **While creating a test script, use Playwright MCP to record the steps and inject them into the framework.**
- Prefer Microsoft MCP servers configured in `.vscode/mcp.json` when the global binary is unavailable.

## Commit and Collaboration

- Follow agreed-upon git commit conventions.
- Update `rules.md` promptly when standards evolve.
- Keep feature files and step defs in sync for reliable BDD execution.

## Data-Driven Testing Standards

- **No Hardcoded Values in Steps**: Step definition files MUST NOT contain hardcoded URLs, API keys, IDs, passwords, or test data. All values must be externalized to configuration or test data files.

- **External Test Data**: All test inputs, expected results, and configuration values must be stored in external JSON files under `/test-data/` or `/config/` directories.

- **Configuration-Driven URLs**: API endpoints, base URLs, and service identifiers must be read from configuration files, not hardcoded in step definitions.

- **No Hardcoded URLs in Scripts**: All URLs must be imported from environment configuration files (.env files) instead of being hardcoded in any scripts or page objects.

- **MCP-Generated Scripts Standards**: When generating scripts from MCP-recorded approaches, use UIActions object functions instead of direct page object methods in Page classes.

- **Selector Object Usage**: All selectors must be stored in the selectors object within page classes. Functions must use `this.selectors.selectorName` instead of hardcoded selector strings.

- **Test Data Import in Background**: For every testing approach (MCP-recorded or manual), if it needs test data, test data must be imported using functions from `testDataManager.ts` in the Background step of feature files.

- **Parameterized Test Case Names**: Don't hardcode test case names in step definitions. Use parameterized scenarios with Examples tables where testCaseName is passed as a parameter from the Examples table (e.g., `Given I have loaded test data for "<testCaseName>"` with Examples containing test case IDs).

## Step Definition Best Practices

- **UI Action Encapsulation**: Step definition files should only contain function calls to page objects and should not have direct UI actions unless absolutely necessary. All UI interactions (click, fill, hover, etc.) must be encapsulated within page object methods.

- **Consolidate Granular Steps**: Avoid creating individual steps for every UI action. Combine related actions into higher-level, business-focused steps (e.g., "When I login as an admin" instead of separate email/password entry steps).

- **Data-Driven Steps**: Step definitions should accept data keys or scenario names that reference external test data, not literal values.

- **Business Language**: Steps should use business domain terminology, not technical implementation details.

- **Parameter Types**: Use descriptive parameter names and types that clearly indicate the data being passed.

## Cucumber Feature Files Guidelines

- **One Behavior per Scenario**: Each scenario should test only one specific rule or user behavior.

- **Write Declaratively**: Describe what the user is trying to achieve, not how they do it. Focus on the business goal, not UI implementation details (e.g., use "When I register my account" instead of "When I fill in the name field and click the submit button").

- **Use Background for Setup**: Place common Given steps that repeat in every scenario of a feature into a Background section to avoid duplication.

- **Use Scenario Outlines for Data Variations**: For testing the same behavior with different data sets, use a Scenario Outline with an Examples table where test case name or id can be passed.

- **Use Clear and Consistent Language**: Employ terminology from the business domain consistently to make features easily understandable for everyone.

- **Tag Scenarios and Features**: Use tags (e.g., @smoke, @regression, @JIRA-123) to organize your tests and allow for selective test runs.

- **Structure with Given, When, Then**:

  Given: Describes the initial state or context before the test begins.

  When: Describes the specific action or event being tested.

  Then: Describes the expected outcome and validates the result.

- **Consolidate Complex Scenarios**: For scenarios requiring multiple actions, use consolidated steps that reference external data files rather than listing every individual action.

- **Combine Steps for Functionality**: In feature files, there is no need to create a step for each action. Combine multiple granular actions into a single step that represents the complete functionality (e.g., "When I create a new lead with complete details" instead of separate steps for each form field).

- **MCP approach only**: Tests are generated only by using the mcp approach workflow.

---

By adhering to these standards, we ensure a high-quality, maintainable, and scalable Playwright BDD framework capable of handling UI, API, and hybrid end-to-end tests effectively.
