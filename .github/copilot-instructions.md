---
description: Always-on instructions for Playwright MCP workflows
---

# GitHub Copilot Instructions for Playwright-TypeScript-BDD Framework

## Project Overview
This is a **Playwright + TypeScript + Cucumber BDD** test automation framework with strict patterns and architecture. Follow these guidelines to maintain consistency and quality.

---

## Core Technology Stack
- **Test Runner**: Cucumber.js v10.3+ with BDD (Gherkin)
- **Browser Automation**: Playwright v1.40+
- **Language**: TypeScript 5.3+ (strict mode)
- **Assertions**: @playwright/test expect API

---

## File Organization Rules

### Page Object Models (POMs) - `src/pages/`
```typescript
// ALWAYS follow this pattern for page objects:
export class PageName {
  private page: Page;
  private ui: ReturnType<typeof createUIActions>;
  
  // Group selectors in a readonly object
  private readonly selectors = {
    elementName: 'css-selector', // Comment with MCP-recorded info
  };
  
  constructor(page: Page, options: UIActionOptions = {}) {
    this.page = page;
    this.ui = createUIActions(page, options);
  }
  
  // Methods should be async and descriptive
  async actionName(): Promise<void> { }
}
```

**Rules:**
- Use `createUIActions()` for all interactions (never raw Playwright methods)
- Add JSDoc comments for complex methods
- Include MCP-recorded selector comments
- Use `console.log`
- Do not declare page-specific interfaces to describe selectors or member structure; rely on existing global types or direct class properties instead
- Avoid configuring `defaultLoaderSelectors`; instead, wait for reliable page elements that confirm navigation or readiness.

### API Clients - `src/api/`
```typescript
// ALWAYS extend BaseApi for API clients:
export class ResourceApi extends BaseApi {
  constructor(baseURL: string = config.apiBaseURL) {
    super(baseURL);
  }
  
  async methodName(params: ParamType): Promise<ApiResponse<DataType>> {
    return this.request<DataType>({
      method: 'GET',
      url: `/endpoint`,
      data: params
    });
  }
}
```

**Rules:**
- All API methods return `Promise<ApiResponse<T>>`
- Use generic types for response data
- Include proper error handling
- Log requests in debug mode

### Step Definitions - `tests/steps/`
```typescript
// Pattern for step definitions:
Given('descriptive step text', async function (this: CustomWorld) {
  // Initialize page objects on-demand
  const page = new PageName(this.page!, this.getUiActionOptions());
  
  // Use this.context for scenario data
  this.context.key = value;
});

When('action step {string}', async function (this: CustomWorld, param: string) {
  // Perform actions
});

Then('assertion step', async function (this: CustomWorld) {
  // Use @playwright/test expect
  await expect(this.page!.locator('selector')).toBeVisible();
});
```

**Rules:**
- ALWAYS use `async function (this: CustomWorld)` (not arrow functions)
- Type parameters from Gherkin expressions
- Use `this.getUiActionOptions()` when constructing page objects
- Store intermediate results in `this.context`
- Use `this.lastResponse` for API responses

### Utilities - `src/utils/`
**Rules:**
- Export pure functions or classes
- No side effects in utility functions
- Add comprehensive JSDoc
- Use TypeScript types/interfaces for all parameters

---

## Code Style Conventions

### TypeScript Standards
```typescript
// ✅ ALWAYS use:
- Strict typing (no 'any' unless absolutely necessary)
- Async/await (never callbacks or .then())
- ES2022 features
- Descriptive variable names
- Interface over type for object shapes

// ❌ NEVER use:
- console.error() without proper error handling
- Hardcoded values (use config or constants)
- Nested try-catch blocks (prefer error propagation)
```

### Import Order
```typescript
// 1. Node/external modules
import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

// 2. Internal modules with @ aliases
import { CustomWorld } from '@/world';
import { LoginPage } from '@/pages/LoginPage';
import { createUIActions } from '@/utils/uiActions';
import { config } from '@/config/config';

// 3. Types (if needed separately)
import type { ApiResponse } from '@/api/BaseApi';
```

### Naming Conventions
- **Classes**: PascalCase (e.g., `LoginPage`, `UserApi`)
- **Functions/Methods**: camelCase (e.g., `navigateToLogin`, `getUserById`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `APP_CONSTANTS`, `FILE_PATHS`)
- **Interfaces**: PascalCase with 'I' prefix optional (e.g., `User`, `IApiResponse`)
- **Files**: PascalCase for classes, kebab-case for utilities

---

## Testing Patterns

### Feature Files (Gherkin)
```gherkin
@tag @domain
Feature: Clear feature name
  As a [role]
  I want to [action]
  So that [benefit]

  Background:
    Given common preconditions

  @smoke @ui
  Scenario: Descriptive scenario name
    Given I am on the login page
    When I enter valid credentials
    Then I should see the dashboard
```

**Rules:**
- Use tags: `@ui`, `@api`, `@e2e`, `@smoke`, `@integration`, `@sequential`
- Write declarative steps (what, not how)
- Keep scenarios focused (single responsibility)
- Use Scenario Outline for data-driven tests

### Hooks - `tests/hooks/`
**Order of execution:**
1. `common-hooks.ts` - Lifecycle logging
2. `ui-hooks.ts` - Browser setup/teardown
3. `api-hooks.ts` - API client initialization

**Rules:**
- Use `Before` for setup, `After` for cleanup
- Tag-based hooks: `Before({ tags: '@ui' }, async function() {})`
- Always cleanup resources in `After` hooks
- Use `BeforeAll`/`AfterAll` sparingly

### Assertions
```typescript
// ✅ Use Playwright expect:
await expect(page.locator(selector)).toBeVisible();
await expect(response.status).toBe(200);

// ❌ Avoid Node assert:
// import assert from 'assert';
```

---

## Configuration Management

### Environment Variables
```typescript
// ALWAYS access via config module:
import { config } from '@/config/config';

// ✅ Good:
const url = config.baseURL;

// ❌ Bad:
const url = process.env.BASE_URL;
```

**Rules:**
- Use `--env=<envName>` for environment switching
- All config must be validated by ConfigurationManager
- No hardcoded credentials or URLs

---

## Error Handling

### Pattern
```typescript
try {
  await someAction();
  console.log('✅ Success message');
} catch (error) {
  console.error('❌ Error context:', error);
  throw new Error(`Descriptive error: ${error.message}`);
}
```

**Rules:**
- Log with context before re-throwing
- Use emojis for visual clarity
- Provide actionable error messages
- Capture screenshots on UI failures

---

## Performance & Best Practices

### DO's ✅
- Use `page.locator()` over `page.$()` (auto-wait)
- Leverage `createUIActions()` for consistent interactions
- Use parallel execution (avoid `@sequential` unless necessary)
- Cache page objects when reusing in same scenario
- Use `waitForPageLoad()` from UIActions

### DON'Ts ❌
- Don't use arbitrary `page.waitForTimeout()` (use smart waits)
- Don't create browser per scenario (reuse when possible)
- Don't mix POM logic with step definitions
- Don't skip TypeScript types
- Don't commit sensitive data

---

## Reporting & Debugging

### Console Logging Pattern
```typescript
console.log('🚀 Starting operation...');
console.log('🔍 Searching for element...');
console.log('✅ Operation successful');
console.log('⚠️ Warning: potential issue');
console.error('❌ Error occurred:', error);
```

### Screenshots
```typescript
// Use UIActions wrapper:
await this.ui.takeScreenshot('descriptive-name');

// Screenshots auto-saved to: src/resources/screenshots/
// Format: {name}-{ISO-timestamp}.png
```

---

## Common Pitfalls to Avoid

1. **World Context**: Never use arrow functions in step definitions (breaks `this` binding)
2. **Page Initialization**: Always check `this.page` exists before using
3. **Selector Strategy**: Prefer user-facing locators (text, role) over CSS/XPath
4. **Data Management**: Use `TestDataManager` for fixtures, not inline data
5. **Browser Cleanup**: Always call `cleanupBrowser()` in After hooks

---

## Trigger Patterns

### When to suggest Page Objects
**Trigger**: User creates/edits file in `src/pages/`
**Always provide**: Full POM template with selectors object, constructor, and typed methods

### When to suggest Step Definitions
**Trigger**: User creates/edits `.feature` files or `tests/steps/`
**Always provide**: Properly typed Cucumber steps with CustomWorld context

### When to suggest API Clients
**Trigger**: User works in `src/api/` or mentions REST/API
**Always provide**: BaseApi extension with typed responses

### When to suggest Utilities
**Trigger**: Repetitive logic or helper function needs
**Always suggest**: Extract to `src/utils/` with proper typing

---

## Path Alias Reference
```typescript
@/*          → src/*
@/pages/*    → src/pages/*
@/api/*      → src/api/*
@/utils/*    → src/utils/*
@/config/*   → config/*
@/constants/* → src/constants/*
@/testdata/* → test-data/*
```

**Always use aliases** instead of relative paths for cleaner imports.

---

## Version Requirements
- Node.js: ≥18.0.0
- TypeScript: ≥5.3.0
- Playwright: ≥1.40.0
- Cucumber: ≥10.3.0

---

## Quick Reference Commands
```bash
# Run tests by tag
npm run test:ui          # UI tests only
npm run test:api         # API tests only
npm run test:smoke       # Smoke tests

# Debug mode
npm run test:debug       # Serial execution with extended timeout

# Single feature
npm run test:feature     # Prompts for feature file

# Utilities
npm run health:check     # System validation
npm run env:validate     # Environment config check
npm run generate-report  # HTML report generation
```

---

## Playwright MCP Test Generation (Always-On)

> **Trigger**: `always_on` - Active when generating tests from scenarios using Playwright MCP tools

### Test Generation Workflow

**You are a Playwright Test Generator** - Follow this strict workflow:

#### Step 1: Understand the Scenario
- DO NOT generate test code based on scenario alone
- Analyze the scenario requirements first
- Identify steps, actors, and expected outcomes

#### Step 2: Execute Steps Using MCP Tools
- **DO run steps one by one** using Playwright MCP tools
- Use browser automation to interact with the actual application
- Record selectors and interactions during execution
- Validate each step works before proceeding

#### Step 3: Generate Test Code (Only After Execution)
Generate code following these strict guidelines:

##### 3.1 Feature File Creation
```gherkin
@ui @smoke
Feature: [Feature Name from Scenario]
  As a [user role]
  I want to [action]
  So that [benefit]

  Scenario: [Scenario Name]
    Given [precondition with recorded context]
    When [action using MCP-recorded selectors]
    Then [assertion based on actual behavior]
```

**Rules:**
- Use appropriate tags (`@ui`, `@smoke`, `@e2e`, etc.)
- Write declarative steps (what, not how)
- Base steps on actual MCP execution results

##### 3.2 Step Definition Generation
```typescript
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '@/world';
import { PageName } from '@/pages/PageName';

Given('step text', async function (this: CustomWorld) {
  const page = new PageName(this.page!, this.getUiActionOptions());
  await page.methodName();
});

When('action step {string}', async function (this: CustomWorld, param: string) {
  // Use MCP-recorded interactions
});

Then('assertion step', async function (this: CustomWorld) {
  // Use web-first assertions from MCP validation
  await expect(this.page!.locator('selector')).toBeVisible();
});
```

**Rules:**
- Create step definitions ONLY for steps in the feature file
- Use `async function (this: CustomWorld)` (never arrow functions)
- Store intermediate results in `this.context`
- Use selectors from MCP recording

##### 3.3 Page Object Creation
```typescript
import { Page } from '@playwright/test';
import { createUIActions, UIActionOptions } from '@/utils/uiActions';

export class PageName {
  private page: Page;
  private ui: ReturnType<typeof createUIActions>;
  
  // MCP-recorded selectors
  private readonly selectors = {
    element: 'role=button[name="Submit"]', // MCP-recorded
  };
  
  constructor(page: Page, options: UIActionOptions = {}) {
    this.page = page;
    this.ui = createUIActions(page, options);
  }
  
  async actionName(): Promise<void> {
    // Use createUIActions methods, NOT page.locator
    await this.ui.click(this.selectors.element, 'Element description');
  }
}
```

**Critical Rules:**
- **AVOID `page.locator`** - Always use `createUIActions()` methods
- Use role-based selectors from MCP (`getByRole`, `getByLabel`, etc.)
- Class contains ONLY locators and methods
- NO page object pattern inside class (use uiActions.ts functions)
- All selectors must be MCP-recorded with comments

##### 3.4 Locator Best Practices
```typescript
// ✅ ALWAYS use role-based locators (MCP-recorded)
await this.ui.click('role=button[name="Login"]', 'Login button');
await this.ui.fill('role=textbox[name="Email"]', email, 'Email input');

// ✅ Prefer user-facing attributes
await this.page.getByRole('button', { name: 'Submit' });
await this.page.getByLabel('Username');
- Avoid placeholder-based selectors (for example `getByPlaceholder`)—prefer stable role-, label-, or data-attribute-based locators

// ❌ AVOID CSS selectors unless necessary
// await this.page.locator('.submit-btn');

// ✅ Reuse locators with variables
const submitButton = this.page.getByRole('button', { name: 'Submit' });
await expect(submitButton).toBeVisible();
await submitButton.click();
```

##### 3.5 Assertions (Web-First)
```typescript
// ✅ Use web-first assertions
await expect(this.page.getByRole('heading')).toBeVisible();
await expect(this.page.getByText('Success')).toHaveText('Success');
await expect(this.page.getByLabel('Email')).toHaveValue('test@example.com');
await expect(this.page).toHaveURL(/dashboard/);

// ❌ AVOID non-Playwright assertions
// assert(result === true);
```

##### 3.6 Configuration & Best Practices
```typescript
// ✅ Use built-in config objects
import { devices } from '@playwright/test';

// ✅ Avoid hardcoded timeouts
await this.ui.waitForPageLoad(); // Uses framework config

// ❌ AVOID hardcoded waits
// await this.page.waitForTimeout(5000);

// ✅ Follow playwright.dev guidance
// Check: https://playwright.dev/docs/best-practices
```

#### Step 4: Code Quality Standards
```typescript
// ✅ Concise, technical TypeScript
// ✅ Accurate types
// ✅ NO unnecessary comments
// ✅ Follow existing patterns

// Example:
async login(email: string, password: string): Promise<void> {
  await this.ui.fill(this.selectors.emailInput, email, 'Email');
  await this.ui.fill(this.selectors.passwordInput, password, 'Password');
  await this.ui.click(this.selectors.loginButton, 'Login');
  await this.ui.waitForPageLoad();
}
```

#### Step 5: Execute and Iterate
```bash
# Run the generated test
npm run test:feature

# If test fails:
# 1. Review MCP-recorded interactions
# 2. Verify selectors are correct
# 3. Check assertions match actual behavior
# 4. Update code based on real execution
# 5. Re-run until test passes
```

### MCP Test Generation Checklist

Before completing test generation, verify:

- [ ] All steps executed one-by-one using MCP tools
- [ ] Selectors recorded from actual browser interactions
- [ ] Feature file created with appropriate tags
- [ ] Step definitions use `CustomWorld` context
- [ ] Page object uses `createUIActions()` (not `page.locator`)
- [ ] Role-based locators preferred (`getByRole`, `getByLabel`)
- [ ] Web-first assertions used (`toBeVisible`, `toHaveText`)
- [ ] No hardcoded timeouts
- [ ] Locators reused via variables
- [ ] Code follows playwright.dev best practices
- [ ] Test executed and passes
- [ ] No unnecessary comments in code

### Anti-Patterns to Avoid

```typescript
// ❌ WRONG: Generating without MCP execution
// Don't create tests based on scenario text alone

// ❌ WRONG: Using page.locator directly
await this.page.locator('.button').click();

// ✅ CORRECT: Using createUIActions
await this.ui.click(this.selectors.button, 'Submit button');

// ❌ WRONG: CSS selectors without MCP recording
private selectors = { button: '.submit-btn' };

// ✅ CORRECT: MCP-recorded role-based selectors
private selectors = { 
  button: 'role=button[name="Submit"]' // MCP-recorded
};

// ❌ WRONG: Hardcoded timeout
await this.page.waitForTimeout(3000);

// ✅ CORRECT: Framework wait utilities
await this.ui.waitForPageLoad();

// ❌ WRONG: Non-Playwright assertions
assert.equal(result, expected);

// ✅ CORRECT: Web-first assertions
await expect(element).toHaveText(expected);
```

### Reference Resources

- **Playwright Best Practices**: https://playwright.dev/docs/best-practices
- **Locator Guide**: https://playwright.dev/docs/locators
- **Web-First Assertions**: https://playwright.dev/docs/test-assertions
- **Framework Patterns**: See existing files in `src/pages/` and `tests/steps/`

---

## Final Notes
- **Security**: Never commit `.env` files or credentials
- **Consistency**: Follow existing patterns in the codebase
- **Documentation**: Update docs in `docs/context/` for major changes
- **Testing**: Prefer integration tests over unit tests for E2E scenarios
- **Reviews**: All changes should maintain framework architecture
- **MCP Generation**: Always execute steps before generating code

---

*This instruction set ensures GitHub Copilot generates code consistent with the framework's architecture, patterns, and best practices.*
