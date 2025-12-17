# Copilot Quick Reference

Quick reference for daily use when working with GitHub Copilot in this Playwright-TypeScript-BDD framework.

---

## 🎯 The Golden Rule

> **Execute with MCP first, generate code second.**

---

## ⚡ MCP Test Generation Workflow

```
Scenario → MCP Execute → Record Selectors → Generate Code → Test → Pass ✅
```

### 6 Steps (Always Follow)

1. **Understand** the scenario requirements
2. **Execute** steps with MCP browser tools (DON'T skip!)
3. **Generate** code: Feature file + Steps + Page objects
4. **Apply** framework patterns and standards
5. **Execute** the test with `npm run test:feature`
6. **Iterate** until all tests pass

---

## ✅ DO's

| Action                   | Example                                                             |
| ------------------------ | ------------------------------------------------------------------- |
| **Use createUIActions**  | `await this.ui.click(selector, 'Button')`                           |
| **Role-based locators**  | `getByRole('button', { name: 'Submit' })`                           |
| **Web-first assertions** | `await expect(element).toBeVisible()`                               |
| **Reuse locators**       | `const btn = page.getByRole(...); await expect(btn).toBeVisible();` |
| **Framework waits**      | `await this.ui.waitForPageLoad()`                                   |
| **MCP comments**         | `element: 'role=button[name="Submit"]' // MCP-recorded`             |

---

## ❌ DON'Ts

| Anti-Pattern                 | Why Not                                 |
| ---------------------------- | --------------------------------------- |
| **Generate without MCP**     | Code won't match reality                |
| **`page.locator()`**         | Use `createUIActions()` instead         |
| **CSS selectors**            | Prefer role-based locators              |
| **`waitForTimeout()`**       | No hardcoded timeouts                   |
| **Arrow functions in steps** | Use `async function(this: CustomWorld)` |

---

## 📝 Code Templates

### Feature File

```gherkin
@ui @smoke
Feature: [Name]
  As a [user]
  I want to [action]
  So that [benefit]

  Scenario: [Name]
    Given [precondition]
    When [action]
    Then [assertion]
```

### Step Definition

```typescript
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '@/world';
import { PageClass } from '@/pages/PageClass';

Given('step text', async function (this: CustomWorld) {
  const page = new PageClass(this.page!, this.getUiActionOptions());
  await page.method();
});
```

### Page Object

```typescript
import { Page } from '@playwright/test';
import { createUIActions, UIActionOptions } from '@/utils/uiActions';

export class PageName {
  private page: Page;
  private ui: ReturnType<typeof createUIActions>;

  private readonly selectors = {
    element: 'role=button[name="Action"]', // MCP-recorded
  };

  constructor(page: Page, options: UIActionOptions = {}) {
    this.page = page;
    this.ui = createUIActions(page, options);
  }

  async action(): Promise<void> {
    await this.ui.click(this.selectors.element, 'Description');
    await this.ui.waitForPageLoad();
  }
}
```

---

## 🔍 Locator Priority

1. ✅ `getByRole('button', { name: 'Submit' })`
2. ✅ `getByLabel('Email address')`
3. ✅ `getByPlaceholder('Enter email')`
4. ✅ `getByText('Welcome')`
5. ⚠️ `getByTestId('element')` - Only when necessary
6. ❌ CSS/XPath - Avoid

---

## 🎯 Common Assertions

```typescript
// Visibility
await expect(element).toBeVisible();
await expect(element).toBeHidden();

// Text
await expect(element).toHaveText('Expected');
await expect(element).toContainText('Partial');

// Value
await expect(input).toHaveValue('value');

// State
await expect(button).toBeEnabled();
await expect(checkbox).toBeChecked();

// URL & Title
await expect(page).toHaveURL(/pattern/);
await expect(page).toHaveTitle('Title');
```

---

## 🚀 Common Commands

```bash
# Run tests
npm run test:feature      # Single feature
npm run test:ui           # All UI tests
npm run test:smoke        # Smoke tests
npm run test:debug        # Debug mode

# Utilities
npm run health:check      # System health
npm run env:validate      # Environment check
npm run generate-report   # Generate reports
```

---

## 🐛 Quick Fixes

| Issue               | Fix                                               |
| ------------------- | ------------------------------------------------- |
| Uses `page.locator` | Replace with `this.ui.click()` / `this.ui.fill()` |
| Hardcoded timeout   | Use `await this.ui.waitForPageLoad()`             |
| CSS selector        | Convert to `getByRole` or `getByLabel`            |
| Sync assertion      | Use `await expect().toBeVisible()`                |
| Arrow function      | Change to `async function (this: CustomWorld)`    |

---

## 📋 Pre-Generation Checklist

Before generating test:

- [ ] MCP tools available
- [ ] Scenario understood
- [ ] Steps identified

## 📋 Post-Generation Checklist

After code generation:

- [ ] MCP execution completed
- [ ] Feature file has tags (`@ui`, `@smoke`)
- [ ] Step definitions use `CustomWorld`
- [ ] Page object uses `createUIActions()`
- [ ] Role-based locators used
- [ ] Web-first assertions only
- [ ] No hardcoded timeouts
- [ ] Test executes and passes

---

## 💡 Pro Tips

1. **Keep reference files open** - Copilot learns from context
2. **Be specific in prompts** - "Generate login test using MCP"
3. **Review before accepting** - Verify against patterns
4. **Use existing patterns** - Reference `LoginPage.ts`
5. **Update selectors** - Keep MCP comments current

---

## 📚 Full Documentation

- **Complete Instructions**: [`.github/copilot-instructions.md`](copilot-instructions.md)
- **Playwright Docs**: https://playwright.dev/
- **Best Practices**: https://playwright.dev/docs/best-practices

---

_Keep this handy for daily reference!_ 📌
