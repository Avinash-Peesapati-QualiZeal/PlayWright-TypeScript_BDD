# MCP Recording: Admin Login Scenario

**Date**: November 11, 2025  
**Scenario**: I login as an admin user  
**Test Case**: Verify admin user can successfully login to Salesforce

---

## Recording Session Details

- **MCP Command**: `npx @playwright/mcp@latest --browser=chromium --caps=tracing --save-trace --output-dir=./tests/mcp-output --viewport-size=1280x720 --timeout-action=10000`
- **Browser**: Chromium (headed)
- **Viewport**: 1280x720
- **Trace**: Saved to `./tests/mcp-output`

---

## Test Data Used

From `src/utils/users.ts`:

- **Role**: admin
- **Username**: vignesh.ponna900@agentforce.com
- **Password**: Password@123

From `.env.default`:

- **Base URL**: https://orgfarm-52b56b3f04-dev-ed.develop.my.salesforce.com/

---

## MCP-Recorded Steps

### Step 1: Navigate to Login Page

```javascript
await page.goto('https://orgfarm-52b56b3f04-dev-ed.develop.my.salesforce.com/');
```

**Page State After Navigation**:

- URL: `https://orgfarm-52b56b3f04-dev-ed.develop.my.salesforce.com/`
- Title: `Login | Salesforce`
- Key Elements Visible:
  - Username textbox (ref: e15)
  - Password textbox (ref: e16)
  - Log In button (ref: e17)
  - Remember me checkbox (ref: e19)
  - Forgot Your Password? link (ref: e22)

### Step 2: Fill Username Field

```javascript
await page.getByRole('textbox', { name: 'Username' }).fill('vignesh.ponna900@agentforce.com');
```

**MCP-Recorded Selector**: `getByRole('textbox', { name: 'Username' })`  
**Alternative Selector**: `[name="username"]`

### Step 3: Fill Password Field

```javascript
await page.getByRole('textbox', { name: 'Password' }).fill('Password@123');
```

**MCP-Recorded Selector**: `getByRole('textbox', { name: 'Password' })`  
**Alternative Selector**: `[name="pw"]`

### Step 4: Click Login Button

```javascript
await page.getByRole('button', { name: 'Log In' }).click();
```

**MCP-Recorded Selector**: `getByRole('button', { name: 'Log In' })`  
**Alternative Selector**: `[name="Login"]`

### Step 5: Verify Login Success

**Post-Login State**:

- URL Changed to: `https://orgfarm-52b56b3f04-dev-ed.develop.lightning.force.com/lightning/page/home`
- Title: `Home | Salesforce`
- User landed on: Salesforce Lightning Experience Home (Seller Home)
- Key Elements Visible:
  - Navigation menu (Sales app)
  - Global header with search, favorites, setup buttons
  - Home, Opportunities, Leads, Tasks, Files, Accounts, Contacts, Campaigns navigation items
  - Seller Home dashboard with widgets:
    - Close Deals (Opportunities)
    - Plan My Accounts (4 Accounts)
    - Grow Relationships (9 Contacts)
    - Build Pipeline (0 Leads)
    - Today's Events
    - Today's Tasks
    - Recent Records

**Verification Selectors**:

- App Launcher button: `button[title="App Launcher"]`
- Sales heading: `heading[level=1]` with text "Sales"
- Home navigation item: `link[href="/lightning/page/home"]`
- User profile button: `button` with tooltip "View profile"

---

## Framework Integration

### Updated Selectors (Role-Based)

```typescript
private readonly selectors = {
  // Login page - MCP-recorded role-based selectors
  usernameInput: { role: 'textbox', name: 'Username' }, // Primary
  passwordInput: { role: 'textbox', name: 'Password' }, // Primary
  loginButton: { role: 'button', name: 'Log In' },      // Primary
  rememberMeCheckbox: { role: 'checkbox', name: 'Remember me' },
  forgotPasswordLink: { role: 'link', name: 'Forgot Your Password?' },

  // Fallback attribute selectors
  usernameInputFallback: '[name="username"]',
  passwordInputFallback: '[name="pw"]',
  loginButtonFallback: '[name="Login"]',

  // Post-login verification
  appLauncher: { role: 'button', name: 'App Launcher' },
  salesHeading: { role: 'heading', name: 'Sales', level: 1 },
  homeNavItem: { role: 'link', name: 'Home' },
  setupButton: { role: 'button', name: 'Setup' },
};
```

### Page Object Methods (Using createUIActions)

```typescript
/**
 * MCP-recorded: Fill username using role-based selector
 */
async fillUsername(username: string): Promise<void> {
  await this.ui.click(this.selectors.usernameInput); // Focus the field
  await this.page.getByRole('textbox', { name: 'Username' }).fill(username);
  console.log(`✅ Filled username: ${username}`);
}

/**
 * MCP-recorded: Fill password using role-based selector
 */
async fillPassword(password: string): Promise<void> {
  await this.ui.click(this.selectors.passwordInput); // Focus the field
  await this.page.getByRole('textbox', { name: 'Password' }).fill(password);
  console.log('✅ Filled password');
}

/**
 * MCP-recorded: Click login button using role-based selector
 */
async clickLoginButton(): Promise<void> {
  await this.page.getByRole('button', { name: 'Log In' }).click();
  console.log('🔐 Clicked login button');
}

/**
 * MCP-recorded: Login with role (integrates with user management)
 */
async loginWithRole(role: string): Promise<void> {
  const user = getUserByRole(role);
  if (!user) {
    throw new Error(`User with role '${role}' not found`);
  }

  console.log(`🔐 Logging in with ${role} user: ${user.username}`);
  await this.fillUsername(user.username);
  await this.fillPassword(user.password);
  await this.clickLoginButton();
}
```

### Verification Method (Web-First Assertions)

```typescript
/**
 * MCP-recorded: Verify login success with web-first assertions
 */
async verifyLoginSuccess(): Promise<void> {
  try {
    // Wait for navigation away from login page (auto-retrying)
    await expect(this.page).not.toHaveURL(/\/login/, { timeout: 30000 });

    // Verify we're on Lightning Experience (auto-retrying)
    await expect(this.page).toHaveURL(/lightning\.force\.com/, { timeout: 30000 });

    // Verify key navigation elements are visible (auto-retrying)
    await expect(this.page.getByRole('button', { name: 'App Launcher' })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'Sales', level: 1 })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Home' })).toBeVisible();

    // Verify page title
    await expect(this.page).toHaveTitle(/Home.*Salesforce/i);

    console.log('✅ Login successful - verified on Salesforce Home');
  } catch (error) {
    await this.ui.takeScreenshot('login-success-verification-failure');
    throw new Error(`Login success verification failed: ${error.message}`);
  }
}
```

### Step Definition (Consolidated)

```typescript
When('I login as an admin user', async function (this: CustomWorld) {
  // Initialize LoginPage on-demand
  if (!loginPage) {
    if (!this.page) throw new Error('Page is not initialized');
    loginPage = new LoginPage(this.page, this.getUiActionOptions());
  }

  // Perform login using MCP-recorded method
  await loginPage.loginWithRole('admin');

  // Verify login success
  await loginPage.verifyLoginSuccess();

  console.log('✅ Admin login completed successfully');
});
```

---

## Key Improvements from MCP Recording

### ✅ Role-Based Selectors

- **Before**: CSS/attribute selectors (`[name="username"]`, `[name="pw"]`)
- **After**: User-facing role-based selectors (`getByRole('textbox', { name: 'Username' })`)
- **Benefit**: More resilient, accessibility-aligned, less brittle

### ✅ Web-First Assertions

- **Before**: Manual boolean checks (`isVisible()`, `textContent()`)
- **After**: Auto-retrying web-first assertions (`toBeVisible()`, `toHaveURL()`)
- **Benefit**: Eliminates race conditions and flaky tests

### ✅ Consolidated Actions

- **Before**: Separate steps for username, password, button click
- **After**: Single `loginWithRole()` method
- **Benefit**: Better abstraction, easier to maintain

### ✅ User Management Integration

- **Before**: Hardcoded credentials in steps
- **After**: Centralized user management via `users.ts`
- **Benefit**: Single source of truth for test users

### ✅ Robust Verification

- **Before**: Single URL check
- **After**: Multiple element verifications (App Launcher, Sales heading, Home link)
- **Benefit**: More confident assertion of successful login state

---

## Test Execution Evidence

**Screenshot**: `tests/mcp-output/admin-login-success.png`  
**Trace File**: Available in `tests/mcp-output/` (generated by MCP)

**Verified Elements in Screenshot**:

- ✅ Salesforce logo visible
- ✅ Sales app navigation visible (Home, Opportunities, Leads, etc.)
- ✅ Seller Home dashboard loaded
- ✅ User greeting: "Good afternoon, Vignesh. Let's get selling!"
- ✅ Dashboard widgets: Close Deals, Plan My Accounts, Grow Relationships, Build Pipeline
- ✅ Navigation menu fully loaded

---

## Next Steps

1. ✅ MCP recording completed
2. ✅ Selectors extracted and documented
3. ⏳ Update LoginPage.ts with role-based selectors
4. ⏳ Update verification methods with web-first assertions
5. ⏳ Test the updated implementation
6. ⏳ Commit changes with descriptive message

---

## Files to Update

1. **`src/pages/LoginPage.ts`**:
   - Update selectors to use role-based approach
   - Modify fillUsername/fillPassword to use getByRole
   - Update verifyLoginSuccess with web-first assertions

2. **`tests/steps/ui/login-steps.ts`**:
   - Already using consolidated approach ✅
   - No changes needed

3. **`tests/features/ui/user-management.feature`**:
   - Already has correct scenario ✅
   - No changes needed

---

**MCP Recording Status**: ✅ Complete  
**Integration Status**: ⏳ In Progress  
**Session Output**: This file (`2025-11-11-admin-login-scenario.md`)
