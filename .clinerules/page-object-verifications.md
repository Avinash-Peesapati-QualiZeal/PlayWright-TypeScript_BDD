## Brief overview
This rule establishes the Page Object Model for Verifications as the standard architectural pattern for implementing verification logic in Playwright BDD test frameworks. All verification assertions should be centralized in page objects rather than scattered throughout step definitions.

## Core Principles

- **Centralize Verification Logic**: All verification methods must reside in their respective page objects
- **Page Objects Own Verifications**: Each page object is responsible for verifying its own state and content
- **Step Definitions Call Page Methods**: Step definitions should only orchestrate calls to page object verification methods
- **No Inline Assertions**: Direct Playwright `expect()` calls in step definitions are prohibited

## Implementation Guidelines

### ✅ Required Structure for Page Objects

```typescript
export class LoginPage {
  // ... existing action methods

  /**
   * Verify login page loaded successfully
   */
  async verifyLoginPageLoaded(): Promise<void> {
    try {
      // Verification logic here
      await this.ui.waitForVisible(this.selectors.emailInput);
      await this.ui.waitForVisible(this.selectors.passwordInput);

      const currentUrl = this.page.url();
      const isValidPage = /salesforce\.com|force\.com/.test(currentUrl);
      expect(isValidPage).toBe(true);

      console.log('✅ Login page loaded successfully');
    } catch (error) {
      await this.takeScreenshot('verification-failure');
      throw new Error(`Verification failed: ${error.message}`);
    }
  }

  /**
   * Verify login success with navigation
   */
  async verifyLoginSuccess(): Promise<void> {
    try {
      await this.page.waitForURL((url) => !url.pathname.includes('/login'));
      const currentUrl = this.page.url();
      expect(currentUrl).toMatch(/salesforce\.com|force\.com/);
      console.log('✅ Login successful');
    } catch (error) {
      await this.takeScreenshot('login-success-failure');
      throw error;
    }
  }
}
```

### ✅ Required Structure for Step Definitions

```typescript
// ❌ Bad: Inline verification logic
Then('I should be on the Salesforce dashboard', async function (this: CustomWorld) {
  const currentUrl = this.page.url();
  expect(currentUrl).not.toContain('/login');
  expect(currentUrl).toContain('salesforce.com');
});

// ✅ Good: Call page object verification method
Then('I should be on the Salesforce dashboard', async function (this: CustomWorld) {
  if (!dashboardPage) {
    dashboardPage = new DashboardPage(this.page);
  }
  await dashboardPage.verifyDashboardLoaded({ timeout: 30000 });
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

### Phase 1: Identify Existing Violations
- Audit all step definition files for inline verification logic
- Document all `expect()` calls that should be moved to page objects
- Create inventory of verification methods that need to be implemented

### Phase 2: Implement Page Object Methods
- Add verification methods to existing page objects
- Ensure proper error handling and screenshot capture
- Test verification methods independently

### Phase 3: Update Step Definitions
- Replace inline verification logic with page object method calls
- Update step definitions to use the new verification methods
- Remove direct Playwright `expect()` calls from step definitions

### Phase 4: Validation and Cleanup
- Run full test suite to ensure all verifications work correctly
- Remove any unused verification code from step definitions
- Update documentation and examples

## Examples by Pattern

### Page Load Verification
```typescript
// In page object
async verifyPageLoaded(): Promise<void> {
  await this.ui.waitForVisible(this.selectors.mainContent);
  await this.ui.waitForVisible(this.selectors.pageTitle);
  expect(await this.getPageTitle()).toBeTruthy();
}
```

### Content Verification
```typescript
// In page object
async verifyContentDisplayed(expectedText: string): Promise<void> {
  const content = await this.ui.getText(this.selectors.contentArea);
  expect(content.toLowerCase()).toContain(expectedText.toLowerCase());
}
```

### Navigation Verification
```typescript
// In page object
async verifyNavigationSuccess(expectedPath: string): Promise<void> {
  await this.page.waitForURL((url) => url.pathname.includes(expectedPath));
  const currentUrl = this.page.url();
  expect(currentUrl).toMatch(new RegExp(expectedPath));
}
```

## Enforcement

- **Code Reviews**: All pull requests must be reviewed for compliance with this rule
- **Linting**: Consider adding custom ESLint rules to detect inline verification logic
- **CI/CD**: Automated checks can flag violations during build process
- **Documentation**: Update coding standards and examples to reflect this pattern

## Exceptions

### When Inline Verification is Acceptable
- **Simple boolean checks** that don't require complex logic
- **Debugging scenarios** during development (must be removed before commit)
- **Performance-critical verifications** where page object overhead is not acceptable
- **Framework-level assertions** that don't relate to specific page state

All exceptions must be documented and approved by the team lead.

---

**This rule ensures consistent, maintainable, and robust verification logic across the entire test automation framework.**