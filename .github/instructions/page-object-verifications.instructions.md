---
applyTo: '**'
---

## Brief overview

This rule establishes the Page Object Model for Verifications as the standard architectural pattern for implementing verification logic in Playwright BDD test frameworks. All verification assertions should be centralized in page objects rather than scattered throughout step definitions. This guide incorporates best practices from Playwright's official documentation and the Playwright MCP server to ensure reliable, non-flaky test verifications.

## Core Principles

- **Centralize Verification Logic**: All verification methods must reside in their respective page objects
- **Page Objects Own Verifications**: Each page object is responsible for verifying its own state and content
- **Step Definitions Call Page Methods**: Step definitions should only orchestrate calls to page object verification methods
- **Use Web-First Assertions**: Always use Playwright's auto-retrying web-first assertions (e.g., `toBeVisible()`, `toHaveText()`)
- **Avoid Manual Assertions**: Never use manual boolean checks like `isVisible()` wrapped in `expect()` - they don't auto-retry
- **User-Facing Locators**: Prefer role-based and user-facing locators over CSS selectors for resilient tests
- **Use `this.ui` for Locators**: Always use `this.ui.getByRole()`, `this.ui.getByLabel()`, etc. instead of `this.page.getByRole()` - maintains framework abstraction and enables evidence tracking
- **`this.page` Only for Page-Level Assertions**: Use `this.page` ONLY for page-level assertions like `toHaveURL()` and `toHaveTitle()`

## Web-First Assertions: The Foundation

### ❌ WRONG: Manual Assertions (Non-Auto-Retrying)

```typescript
// DON'T DO THIS - no auto-retry, causes flaky tests
async verifyPageLoaded(): Promise<void> {
  expect(await this.page.getByText('welcome').isVisible()).toBe(true);
  // ^ isVisible() is called immediately, doesn't wait for element
}
```

### ✅ CORRECT: Web-First Assertions (Auto-Retrying)

```typescript
// DO THIS - automatically retries until condition is met or timeout
async verifyPageLoaded(): Promise<void> {
  await expect(this.page.getByText('welcome')).toBeVisible();
  // ^ Playwright waits and retries until element is visible
}
```

**Why This Matters:**
- Manual assertions (`isVisible()`, `textContent()`, etc.) check immediately without waiting
- Web-first assertions (`toBeVisible()`, `toHaveText()`, etc.) auto-retry until condition is met (up to 5 seconds default)
- This eliminates race conditions and flaky tests

## Implementation Guidelines

### ✅ Required Structure for Page Objects

```typescript
export class LoginPage {
  private page: Page;
  private ui: ReturnType<typeof createUIActions>;
  
  private readonly selectors = {
    emailInput: 'role=textbox[name="Email"]', // MCP-recorded, user-facing
    passwordInput: 'role=textbox[name="Password"]',
    submitButton: 'role=button[name="Log In"]',
    errorMessage: 'role=alert',
    dashboardHeading: 'role=heading[name="Dashboard"]',
  };

  /**
   * ✅ CORRECT: Verify page loaded using web-first assertions
   */
  async verifyPageLoaded(): Promise<void> {
    try {
      // Use web-first assertions with this.ui.getByRole() that auto-retry
      await expect(this.ui.getByRole('textbox', { name: 'Username' })).toBeVisible();
      await expect(this.ui.getByRole('textbox', { name: 'Password' })).toBeVisible();
      await expect(this.ui.getByRole('button', { name: 'Submit' })).toBeEnabled();
      
      // For URL verification, use toHaveURL which auto-retries (this.page is OK here)
      await expect(this.page).toHaveURL(/expected-path/i);
      
      console.log('✅ Page loaded successfully');
    } catch (error) {
      await this.ui.takeScreenshot('page-verification-failure');
      throw new Error(`Page verification failed: ${error.message}`);
    }
  }

  /**
   * ✅ CORRECT: Verify action success with web-first assertions
   */
  async verifyActionSuccess(): Promise<void> {
    try {
      // Wait for URL to change (auto-retrying) - this.page is OK for page-level assertions
      await expect(this.page).not.toHaveURL(/old-path/i);
      
      // Verify expected elements are visible (auto-retrying) - use this.ui.getByRole()
      await expect(this.ui.getByRole('heading', { name: /success/i })).toBeVisible();
      
      // Verify success message if present - use this.ui.getByRole()
      await expect(this.ui.getByRole('status')).toContainText(/success|completed/i);
      
      console.log('✅ Action completed successfully');
    } catch (error) {
      await this.ui.takeScreenshot('action-success-verification-failure');
      throw error;
    }
  }

  /**
   * ❌ WRONG: Using manual assertions
   */
  async verifyPageLoadedWRONG(): Promise<void> {
    // DON'T DO THIS - causes flaky tests
    const usernameVisible = await this.ui.getByRole('textbox', { name: 'Username' }).isVisible();
    expect(usernameVisible).toBe(true); // No auto-retry!
    
    const url = this.ui.getUrl();
    expect(url).toContain('expected-path'); // Doesn't wait for navigation
  }
}
```

### ✅ Required Structure for Step Definitions

```typescript
// ❌ WRONG: Inline verification with manual assertions
Then('I should be on the home page', async function (this: CustomWorld) {
  const currentUrl = this.page!.url(); // Immediate check, no auto-retry
  expect(currentUrl).not.toContain('/login');
  
  const heading = await this.page!.locator('h1').textContent(); // Immediate check
  expect(heading).toContain('Welcome');
});

// ❌ WRONG: Even with web-first assertions in step definition
Then('I should be on the home page', async function (this: CustomWorld) {
  // Still violates separation of concerns - belongs in page object
  // Also using this.page directly instead of this.ui
  await expect(this.page!).toHaveURL(/home/);
  await expect(this.page!.getByRole('heading')).toContainText('Welcome');
});

// ✅ CORRECT: Call page object verification method
Then('I should be on the home page', async function (this: CustomWorld) {
  if (!this.page) {
    throw new Error('Page is not initialized');
  }
  
  if (!homePage) {
    homePage = new HomePage(this.page, this.getUiActionOptions());
  }
  
  await homePage.verifyPageLoaded();
});

// ✅ CORRECT: With custom timeout options
Then('the record should be created successfully', async function (this: CustomWorld) {
  if (!recordPage) {
    recordPage = new RecordPage(this.page!, this.getUiActionOptions());
  }
  
  const recordData = this.context.createdRecord as RecordFormData;
  await recordPage.verifyRecordCreated(recordData);
});
```

## Verification Method Standards

### Naming Convention

- Methods must start with `verify` (e.g., `verifyLoginSuccess`, `verifyDashboardLoaded`)
- Method names should clearly indicate what is being verified
- Use descriptive names that match the business intent

### Error Handling

- All verification methods must include try-catch blocks
- Automatic screenshot capture on verification failures
- Descriptive error messages that include context
- Proper error propagation to test framework

### Parameters and Options

- Accept optional timeout parameters for flexibility
- Support configurable verification criteria
- Allow partial verification for different test scenarios

## Auto-Retrying vs Non-Retrying Assertions

### ✅ Auto-Retrying Assertions (Preferred for UI)

These assertions wait and retry until the condition is met or timeout is reached:

```typescript
// Element state assertions
await expect(locator).toBeVisible();
await expect(locator).toBeHidden();
await expect(locator).toBeEnabled();
await expect(locator).toBeDisabled();
await expect(locator).toBeChecked();
await expect(locator).toBeFocused();
await expect(locator).toBeEditable();
await expect(locator).toBeEmpty();

// Element content assertions
await expect(locator).toHaveText('exact text');
await expect(locator).toHaveText(/pattern/);
await expect(locator).toContainText('partial text');
await expect(locator).toHaveValue('input value');
await expect(locator).toHaveAttribute('attr', 'value');
await expect(locator).toHaveClass('class-name');
await expect(locator).toHaveCSS('property', 'value');
await expect(locator).toHaveId('element-id');

// Collection assertions
await expect(locator).toHaveCount(5);

// Page-level assertions
await expect(page).toHaveURL('https://example.com/path');
await expect(page).toHaveURL(/pattern/);
await expect(page).toHaveTitle('Page Title');
await expect(page).toHaveTitle(/Title Pattern/);

// Accessibility assertions
await expect(locator).toHaveAccessibleName('name');
await expect(locator).toHaveAccessibleDescription('description');
await expect(locator).toHaveRole('button');
```

### ⚠️ Non-Retrying Assertions (Use Sparingly)

These check immediately without waiting - use only for non-UI data:

```typescript
// Use for API responses, computed values, etc.
expect(response.status).toBe(200);
expect(data.length).toBeGreaterThan(0);
expect(value).toBeTruthy();
expect(array).toContain(item);
expect(object).toHaveProperty('key');
```

### 🔄 Converting Non-Retrying to Retrying with expect.poll

If you need to retry non-UI conditions, use `expect.poll()`:

```typescript
// Polling for dynamic data
await expect.poll(async () => {
  const response = await page.request.get('/api/status');
  return response.status();
}, {
  message: 'API should eventually return 200',
  timeout: 10000,
}).toBe(200);

// Polling for complex conditions
await expect.poll(async () => {
  const items = await page.locator('.item').count();
  return items;
}, {
  timeout: 5000,
}).toBeGreaterThan(3);
```

## Benefits of This Approach

### ✅ Maintainability

- Single source of truth for verification logic
- Changes to verification rules affect all tests consistently
- Easier to update verification logic across the entire test suite

### ✅ Reusability

- Same verification methods can be used across multiple step definitions
- Page objects can be reused across different feature files
- Consistent verification behavior across all tests

### ✅ Debugging

- Centralized error handling with automatic screenshots
- Clear separation between action and verification failures
- Easier to isolate and fix verification issues

### ✅ Testability

- Page object verification methods can be unit tested independently
- Easier to mock and test verification logic in isolation
- Better test coverage of verification scenarios

## Migration Strategy

### Phase 1: Audit Existing Violations

**Identify problematic patterns:**

```bash
# Search for manual assertions in test files
grep -r "await.*\.isVisible()" tests/
grep -r "await.*\.textContent()" tests/
grep -r "await.*\.isEnabled()" tests/
grep -r "await.*\.inputValue()" tests/

# Search for inline expect in step definitions
grep -r "expect(.*page\." tests/steps/
```

**Common violations to fix:**
- Manual boolean checks: `isVisible()`, `isHidden()`, `isEnabled()`, `isDisabled()`
- Value extraction: `textContent()`, `inputValue()`, `getAttribute()`
- Inline assertions in step definitions
- CSS selectors instead of role-based locators

### Phase 2: Convert to Web-First Assertions

**Replace manual assertions with web-first:**

```typescript
// Before (manual assertion)
const isVisible = await element.isVisible();
expect(isVisible).toBe(true);

// After (web-first assertion)
await expect(element).toBeVisible();

// Before (value extraction)
const text = await element.textContent();
expect(text).toContain('expected');

// After (web-first assertion)
await expect(element).toContainText('expected');
```

### Phase 3: Move Verifications to Page Objects

**Extract verification logic from steps:**

```typescript
// Before - in step definition
Then('I should see the main page', async function (this: CustomWorld) {
  await expect(this.page!.getByRole('heading')).toHaveText('Welcome');
  await expect(this.page!.getByRole('navigation')).toBeVisible();
});

// After - in page object
class MainPage {
  async verifyPageLoaded(): Promise<void> {
    // Use this.ui.getByRole() instead of this.page.getByRole()
    await expect(this.ui.getByRole('heading')).toHaveText('Welcome');
    await expect(this.ui.getByRole('navigation')).toBeVisible();
  }
}

// After - in step definition
Then('I should see the main page', async function (this: CustomWorld) {
  await mainPage.verifyPageLoaded();
});
```

### Phase 4: Update Locators to User-Facing

**Replace CSS selectors with role-based locators:**

```typescript
// Before - CSS selectors
private readonly selectors = {
  button: '.submit-btn',
  heading: 'h1.page-title',
  input: '.username-input',
};

// After - MCP-recorded role-based selectors
private readonly selectors = {
  button: 'role=button[name="Submit"]', // MCP-recorded
  heading: 'role=heading[name="Page Title"]', // MCP-recorded
  input: 'role=textbox[name="Username"]', // MCP-recorded
};

// Or use getByRole directly in verifications
await expect(this.page.getByRole('button', { name: 'Submit' })).toBeVisible();
```

### Phase 5: Add Error Handling and Screenshots

**Ensure all verifications have proper error handling:**

```typescript
async verifyPageLoaded(): Promise<void> {
  try {
    await expect(this.page.getByRole('heading')).toBeVisible();
    await expect(this.page.getByRole('main')).toBeVisible();
    console.log('✅ Page loaded successfully');
  } catch (error) {
    await this.ui.takeScreenshot('page-load-verification-failure');
    throw new Error(`Page load verification failed: ${error.message}`);
  }
}
```

### Phase 6: Testing and Validation

**Verify migrations are successful:**

1. Run full test suite with updated verifications
2. Check for reduced flakiness (tests should be more stable)
3. Verify screenshots are captured on failures
4. Ensure error messages are descriptive
5. Validate timeout configurations work correctly

**Before/After Metrics:**
- Test flakiness rate (should decrease significantly)
- Average test execution time (should be similar or faster)
- Failed test debugging time (should decrease with better error messages)

### Quick Reference: Common Conversions

```typescript
// Manual → Web-First Conversions
await element.isVisible()              → await expect(element).toBeVisible()
await element.isHidden()               → await expect(element).toBeHidden()
await element.isEnabled()              → await expect(element).toBeEnabled()
await element.isDisabled()             → await expect(element).toBeDisabled()
await element.textContent()            → await expect(element).toHaveText()
await element.inputValue()             → await expect(element).toHaveValue()
await element.getAttribute('attr')     → await expect(element).toHaveAttribute('attr')
page.url()                             → await expect(page).toHaveURL()
page.title()                           → await expect(page).toHaveTitle()

// CSS → Role-Based Locators
page.locator('.button')                → page.getByRole('button')
page.locator('#input')                 → page.getByLabel('Input Label')
page.locator('h1')                     → page.getByRole('heading', { level: 1 })
page.locator('[data-testid="x"]')     → page.getByTestId('x')
```

## Examples by Pattern

### Page Load Verification

```typescript
// ❌ WRONG: Manual checks
async verifyPageLoadedWRONG(): Promise<void> {
  const mainContentVisible = await this.ui.getByRole('main').isVisible();
  expect(mainContentVisible).toBe(true); // No auto-retry
  
  const title = await this.page.title();
  expect(title).toBeTruthy(); // Immediate check
}

// ✅ CORRECT: Web-first assertions with this.ui.getByRole()
async verifyPageLoaded(): Promise<void> {
  try {
    // Wait for multiple key elements using web-first assertions with this.ui
    await expect(this.ui.getByRole('main')).toBeVisible();
    await expect(this.ui.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(this.page).toHaveTitle(/expected title/i); // this.page is OK for page-level
    
    console.log('✅ Page loaded successfully');
  } catch (error) {
    await this.ui.takeScreenshot('page-load-verification-failure');
    throw new Error(`Page load verification failed: ${error.message}`);
  }
}
```

### Content Verification

```typescript
// ❌ WRONG: Manual text extraction
async verifyContentDisplayedWRONG(expectedText: string): Promise<void> {
  const content = await this.page.locator('[data-content]').textContent();
  expect(content?.toLowerCase()).toContain(expectedText.toLowerCase());
}

// ✅ CORRECT: Web-first text assertions with this.ui
async verifyContentDisplayed(expectedText: string): Promise<void> {
  try {
    const contentLocator = this.ui.getByRole('region', { name: 'content' });
    
    // Use toContainText with case-insensitive regex
    await expect(contentLocator).toContainText(new RegExp(expectedText, 'i'), {
      timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
    });
    
    console.log(`✅ Content verified: "${expectedText}"`);
  } catch (error) {
    await this.ui.takeScreenshot('content-verification-failure');
    throw new Error(`Content verification failed for "${expectedText}": ${error.message}`);
  }
}

// ✅ CORRECT: Multiple content assertions with this.ui
async verifyMultipleFields(expectedData: Record<string, string>): Promise<void> {
  try {
    for (const [field, value] of Object.entries(expectedData)) {
      const fieldLocator = this.ui.getByLabel(field);
      await expect(fieldLocator).toHaveValue(value);
    }
    console.log('✅ All fields verified');
  } catch (error) {
    await this.ui.takeScreenshot('multiple-fields-verification-failure');
    throw error;
  }
}
```

### Navigation Verification

```typescript
// ❌ WRONG: Manual URL check
async verifyNavigationSuccessWRONG(expectedPath: string): Promise<void> {
  await this.page.waitForURL((url) => url.pathname.includes(expectedPath));
  const currentUrl = this.page.url();
  expect(currentUrl).toMatch(new RegExp(expectedPath));
}

// ✅ CORRECT: Web-first URL assertions
async verifyNavigationSuccess(expectedPath: string): Promise<void> {
  try {
    // Use toHaveURL which auto-retries
    await expect(this.page).toHaveURL(new RegExp(expectedPath), {
      timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
    });
    
    console.log(`✅ Navigated to: ${expectedPath}`);
  } catch (error) {
    await this.ui.takeScreenshot('navigation-verification-failure');
    throw new Error(`Navigation verification failed for "${expectedPath}": ${error.message}`);
  }
}

// ✅ CORRECT: Complex navigation with element verification using this.ui
async verifyPageTransition(expectedUrl: string | RegExp, expectedHeading: string): Promise<void> {
  try {
    // Verify URL changed (this.page is OK for page-level assertions)
    await expect(this.page).toHaveURL(expectedUrl, {
      timeout: APP_CONSTANTS.TIMEOUTS.LONG,
    });
    
    // Verify page content loaded - use this.ui.getByRole()
    await expect(this.ui.getByRole('heading', { name: new RegExp(expectedHeading, 'i') }))
      .toBeVisible();
    
    // Verify no loading indicators - use this.ui.getByRole()
    await expect(this.ui.getByRole('status', { name: 'loading' })).toBeHidden();
    
    console.log(`✅ Page transition complete: ${expectedHeading}`);
  } catch (error) {
    await this.ui.takeScreenshot('page-transition-verification-failure');
    throw error;
  }
}
```

### Form Validation Verification

```typescript
// ✅ CORRECT: Verify error messages using this.ui
async verifyValidationError(field: string, expectedError: string): Promise<void> {
  try {
    // Locate field and error message using user-facing attributes with this.ui
    const fieldLocator = this.ui.getByLabel(field);
    const errorLocator = this.ui.getByRole('alert').filter({ hasText: new RegExp(field, 'i') });
    
    // Verify field has error state
    await expect(fieldLocator).toHaveAttribute('aria-invalid', 'true');
    
    // Verify error message is visible and correct
    await expect(errorLocator).toBeVisible();
    await expect(errorLocator).toContainText(expectedError);
    
    console.log(`✅ Validation error verified for ${field}`);
  } catch (error) {
    await this.ui.takeScreenshot('validation-error-verification-failure');
    throw error;
  }
}

// ✅ CORRECT: Verify form submission success using this.ui
async verifyFormSubmissionSuccess(expectedMessage?: string): Promise<void> {
  try {
    // Wait for success message - use this.ui.getByRole()
    const successLocator = this.ui.getByRole('status').filter({ 
      hasText: expectedMessage || /success|saved|created/i 
    });
    await expect(successLocator).toBeVisible({ timeout: APP_CONSTANTS.TIMEOUTS.LONG });
    
    // Verify form is cleared or hidden - use this.ui.getByRole()
    await expect(this.ui.getByRole('form')).toBeHidden();
    
    console.log('✅ Form submission successful');
  } catch (error) {
    await this.ui.takeScreenshot('form-submission-verification-failure');
    throw error;
  }
}
```

### List/Table Verification

```typescript
// ✅ CORRECT: Verify list contains expected items using this.ui
async verifyListContainsItem(itemName: string): Promise<void> {
  try {
    const listItem = this.ui.getByRole('listitem').filter({ hasText: itemName });
    await expect(listItem).toBeVisible();
    
    console.log(`✅ List contains: ${itemName}`);
  } catch (error) {
    await this.ui.takeScreenshot('list-item-verification-failure');
    throw error;
  }
}

// ✅ CORRECT: Verify table row count using this.ui
async verifyTableRowCount(expectedCount: number): Promise<void> {
  try {
    const rows = this.ui.getByRole('row');
    await expect(rows).toHaveCount(expectedCount, {
      timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
    });
    
    console.log(`✅ Table has ${expectedCount} rows`);
  } catch (error) {
    await this.ui.takeScreenshot('table-count-verification-failure');
    throw error;
  }
}

// ✅ CORRECT: Verify specific cell content using this.ui
async verifyCellContent(row: number, column: string, expectedValue: string): Promise<void> {
  try {
    const cell = this.ui
      .getByRole('row')
      .nth(row)
      .getByRole('cell', { name: new RegExp(column, 'i') });
    
    await expect(cell).toHaveText(expectedValue);
    
    console.log(`✅ Cell [${row}, ${column}] = "${expectedValue}"`);
  } catch (error) {
    await this.ui.takeScreenshot('cell-content-verification-failure');
    throw error;
  }
}
```

## Common Pitfalls and Solutions

### Pitfall 1: Using Manual Boolean Methods

```typescript
// ❌ WRONG - Causes flaky tests
const isVisible = await element.isVisible();
expect(isVisible).toBe(true);

const text = await element.textContent();
expect(text).toBe('expected');

const isEnabled = await element.isEnabled();
expect(isEnabled).toBe(true);

// ✅ CORRECT - Auto-retrying
await expect(element).toBeVisible();
await expect(element).toHaveText('expected');
await expect(element).toBeEnabled();
```

### Pitfall 2: Extracting Values Before Assertion

```typescript
// ❌ WRONG - No auto-retry on value extraction
const value = await input.inputValue();
expect(value).toBe('expected value');

const count = await items.count();
expect(count).toBeGreaterThan(0);

// ✅ CORRECT - Use web-first assertions
await expect(input).toHaveValue('expected value');
await expect(items).toHaveCount(1); // or .not.toHaveCount(0)

// ✅ CORRECT - Or use expect.poll for complex checks
await expect.poll(async () => {
  return await items.count();
}).toBeGreaterThan(0);
```

### Pitfall 3: Using CSS Selectors Instead of User-Facing Locators

```typescript
// ❌ WRONG - Brittle, implementation-dependent
await expect(this.page.locator('.submit-btn')).toBeVisible();
await expect(this.page.locator('#user-name')).toHaveText('John');
await expect(this.page.locator('div[data-test="modal"]')).toBeVisible();

// ✅ CORRECT - Resilient, user-facing using this.ui
await expect(this.ui.getByRole('button', { name: 'Submit' })).toBeVisible();
await expect(this.ui.getByLabel('User Name')).toHaveText('John');
await expect(this.ui.getByRole('dialog')).toBeVisible();
```

### Pitfall 4: Not Using Timeouts Appropriately

```typescript
// ❌ WRONG - Hardcoded waits
await this.page.waitForTimeout(3000);
expect(await element.isVisible()).toBe(true);

// ✅ CORRECT - Use smart waits with timeouts
await expect(element).toBeVisible({ 
  timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM 
});

// ✅ CORRECT - Configure timeout for entire verification
async verifySlowOperation(): Promise<void> {
  const slowExpect = expect.configure({ timeout: 30000 });
  await slowExpect(this.page.getByText('Complete')).toBeVisible();
}
```

### Pitfall 5: Not Handling Dynamic Content

```typescript
// ❌ WRONG - Assumes immediate availability
const text = await this.page.locator('.dynamic-content').textContent();
expect(text).toContain('loaded');

// ✅ CORRECT - Wait for dynamic content
await expect(this.page.locator('.dynamic-content')).toContainText('loaded');

// ✅ CORRECT - Wait for specific state before checking
await this.page.waitForLoadState('networkidle');
await expect(this.page.getByRole('status')).toHaveText('Ready');
```

### Pitfall 6: Ignoring Negation Patterns

```typescript
// ❌ WRONG - Manual negation
const isHidden = await element.isHidden();
expect(isHidden).toBe(true);

const text = await element.textContent();
expect(text).not.toBe('error');

// ✅ CORRECT - Use built-in negation
await expect(element).toBeHidden();
await expect(element).not.toHaveText('error');
```

### Pitfall 7: Not Verifying Multiple Conditions

```typescript
// ❌ WRONG - Sequential checks without proper waiting
await expect(button).toBeVisible();
const isEnabled = await button.isEnabled();
expect(isEnabled).toBe(true);

// ✅ CORRECT - Use web-first assertions for all checks
await expect(button).toBeVisible();
await expect(button).toBeEnabled();

// ✅ BETTER - Use soft assertions to check all conditions
await expect.soft(button).toBeVisible();
await expect.soft(button).toBeEnabled();
await expect.soft(button).toHaveText('Submit');
// Test continues even if some assertions fail
```

## Locator Best Practices from Playwright MCP

### Priority Order for Locators

1. **Role-based locators** (highest priority) - use `this.ui.getByRole()`:
```typescript
this.ui.getByRole('button', { name: 'Submit' })
this.ui.getByRole('textbox', { name: 'Username' })
this.ui.getByRole('heading', { name: 'Page Title' })
```

2. **Label-based locators** - use `this.ui.getByLabel()`:
```typescript
this.ui.getByLabel('First Name')
this.ui.getByLabel('Accept Terms')
```

3. **Text-based locators** - use `this.ui.getByText()`:
```typescript
this.ui.getByText('Welcome back')
this.ui.getByTitle('Close dialog')
```

4. **Test ID attributes** (when needed) - use `this.ui.getByTestId()`:
```typescript
this.ui.getByTestId('submit-button') // Uses data-testid by default
```

5. **CSS/XPath** (last resort) - use `this.ui` with string selector:
```typescript
this.ui.click('[data-custom="value"]') // Only when no better option
```

### Locator Filtering and Chaining

```typescript
// ✅ CORRECT - Filter by text using this.ui
const product = this.ui
  .getByRole('listitem')
  .filter({ hasText: 'Product 2' });

await expect(product).toBeVisible();

// ✅ CORRECT - Chain locators using this.ui
const addButton = this.ui
  .getByRole('listitem')
  .filter({ hasText: 'Product 2' })
  .getByRole('button', { name: 'Add to cart' });

await expect(addButton).toBeEnabled();

// ✅ CORRECT - Filter by another locator using this.ui
const article = this.ui
  .getByRole('article')
  .filter({ has: this.ui.getByRole('heading', { name: 'Breaking News' }) });

await expect(article).toBeVisible();
```

## Soft Assertions for Better Debugging

Use soft assertions when you want to check multiple conditions without stopping on first failure:

```typescript
async verifyFormDetails(formData: FormData): Promise<void> {
  try {
    // All these will be checked even if some fail - use this.ui.getByLabel()
    await expect.soft(this.ui.getByLabel('First Name')).toHaveValue(formData.firstName);
    await expect.soft(this.ui.getByLabel('Last Name')).toHaveValue(formData.lastName);
    await expect.soft(this.ui.getByLabel('Email')).toHaveValue(formData.email);
    await expect.soft(this.ui.getByLabel('Phone')).toHaveValue(formData.phone);
    
    // Check if there were any soft assertion failures
    const errors = test.info().errors;
    if (errors.length > 0) {
      await this.ui.takeScreenshot('form-details-verification-failure');
      throw new Error(`Form verification failed with ${errors.length} errors`);
    }
    
    console.log('✅ All form details verified');
  } catch (error) {
    throw error;
  }
}
```

## Accessibility-First Verification

Align verifications with how users interact with the page:

```typescript
// ✅ CORRECT - Verify using accessibility tree with this.ui
async verifyFormAccessibility(): Promise<void> {
  // Check ARIA labels - use this.ui.getByLabel()
  await expect(this.ui.getByLabel('Email Address')).toBeVisible();
  
  // Check ARIA roles - use this.ui.getByRole()
  await expect(this.ui.getByRole('form')).toBeVisible();
  await expect(this.ui.getByRole('button', { name: 'Submit' })).toBeEnabled();
  
  // Check ARIA states - use this.ui.getByRole()
  await expect(this.ui.getByRole('button', { pressed: true })).toBeVisible();
  
  // Check accessible names - use this.ui.getByRole()
  await expect(this.ui.getByRole('button')).toHaveAccessibleName('Submit Form');
  
  // Check accessible descriptions - use this.ui.getByRole()
  await expect(this.ui.getByRole('textbox')).toHaveAccessibleDescription('Enter your email');
  
  console.log('✅ Form accessibility verified');
}
```

## Enforcement

- **Code Reviews**: All pull requests must be reviewed for compliance with this rule
- **Linting**: Consider adding custom ESLint rules to detect inline verification logic
- **CI/CD**: Automated checks can flag violations during build process
- **Documentation**: Update coding standards and examples to reflect this pattern
- **Web-First Assertions Required**: Use TypeScript to enforce `await expect()` patterns
- **Locator Strategy**: Prioritize role-based and label-based locators over CSS selectors

## Exceptions

### When Different Approaches Are Acceptable

1. **API Response Validation** - Non-retrying assertions are appropriate:
```typescript
Then('the API should return status {int}', function(this: CustomWorld, status: number) {
  expect(this.lastResponse.status).toBe(status); // OK for API
});
```

2. **Data Transformation Validation** - Immediate checks on computed values:
```typescript
const transformedData = transformData(rawData);
expect(transformedData.length).toBeGreaterThan(0); // OK for data
```

3. **Debugging During Development** - Temporary inline checks (must be removed before commit):
```typescript
// console.log(await element.textContent()); // Remove before commit
```

**Note**: There are NO exceptions for UI verifications - always use web-first assertions in page objects.

---

## Summary: Key Takeaways

### ✅ DO's

1. **Always use web-first assertions** for UI verifications:
   - `await expect(locator).toBeVisible()` ✅
   - `await expect(locator).toHaveText('text')` ✅
   - `await expect(page).toHaveURL(/pattern/)` ✅

2. **Centralize verifications in page objects**:
   - All `verify*()` methods live in page objects
   - Step definitions only call page object methods
   - No inline assertions in step definitions

3. **Use role-based locators** from MCP recordings:
   - `page.getByRole('button', { name: 'Submit' })` ✅
   - `page.getByLabel('Username')` ✅
   - `page.getByRole('heading', { name: 'Page Title' })` ✅

4. **Include proper error handling**:
   - Try-catch blocks in verification methods
   - Automatic screenshot capture on failures
   - Descriptive error messages

5. **Leverage auto-retry capabilities**:
   - Let Playwright wait for conditions (default 5s timeout)
   - Configure timeouts per assertion when needed
   - Use `expect.poll()` for complex retrying logic

### ❌ DON'Ts

1. **Never use manual boolean methods**:
   - `await element.isVisible()` ❌
   - `await element.textContent()` ❌
   - `await element.isEnabled()` ❌

2. **Never inline assertions in step definitions**:
   - Keep verification logic out of steps
   - Step definitions should orchestrate, not verify

3. **Avoid CSS selectors when possible**:
   - `page.locator('.class')` ❌ (unless necessary)
   - `page.locator('#id')` ❌ (unless necessary)
   - Use user-facing attributes instead

4. **Don't use hardcoded waits**:
   - `page.waitForTimeout(3000)` ❌
   - Use smart waits with web-first assertions instead

5. **Don't extract values before asserting**:
   - Let web-first assertions handle the waiting and extraction

### Most Common Test Failures - Root Causes

Based on Playwright documentation and MCP best practices, tests fail most often due to:

1. **Using manual assertions instead of web-first** (causes 70%+ of flakiness)
2. **Not waiting for elements properly** (using immediate checks)
3. **Brittle CSS selectors** (instead of role-based locators)
4. **Missing error handling** (hard to debug when tests fail)
5. **Not handling dynamic content** (elements loading after initial check)

### Quick Fix Checklist for Failing Tests

When a verification fails, check:

- [ ] Are you using web-first assertions? (`toBeVisible()` not `isVisible()`)
- [ ] Are you using role-based locators? (not CSS selectors)
- [ ] Do you have appropriate timeouts configured?
- [ ] Is the error message descriptive?
- [ ] Is a screenshot captured on failure?
- [ ] Are you verifying user-visible behavior (not implementation details)?
- [ ] Are you checking multiple conditions with proper waits?

### Resources

- **Playwright Best Practices**: https://playwright.dev/docs/best-practices
- **Web-First Assertions**: https://playwright.dev/docs/test-assertions
- **Locator Guide**: https://playwright.dev/docs/locators
- **Playwright MCP**: https://github.com/microsoft/playwright-mcp
- **Framework Instructions**: `.github/copilot-instructions.md`

---

**Remember**: The goal is **resilient, maintainable, and debuggable tests**. Web-first assertions in page objects achieve all three.

````instructions
- **Framework-level assertions** that don't relate to specific page state

All exceptions must be documented and approved by the team lead.

---

**This rule ensures consistent, maintainable, and robust verification logic across the entire test automation framework.**
