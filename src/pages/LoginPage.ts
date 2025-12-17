import { Page, expect } from '@playwright/test';
import { createUIActions, UIActionOptions } from '../utils/uiActions';
import { config } from '../../config/config';
import { getUserByRole, User } from '../utils/users';
import { APP_CONSTANTS } from '../constants';

export class LoginPage {
  private page: Page;
  private ui: ReturnType<typeof createUIActions>;

  // MCP-recorded selectors for Salesforce login (role-based, user-facing)
  private readonly selectors = {
    // Primary role-based selectors (MCP-recorded 2025-11-11)
    usernameInput: '[name="username"]', // Fallback for uiActions
    passwordInput: '[name="pw"]', // Fallback for uiActions
    loginButton: '[name="Login"]', // Fallback for uiActions
    rememberMeCheckbox: '[name="rememberUn"]', // MCP-recorded: checkbox
    forgotPasswordLink: 'text=Forgot Your Password?', // MCP-recorded: link
    errorMessage: '.errorMsg', // Common Salesforce error selector
    successMessage: '[data-testid="success-message"]', // Success message selector
    loadingSpinner: '.waitingSearchDiv', // Common Salesforce loading indicator
  };

  constructor(page: Page, options: UIActionOptions = {}) {
    this.page = page;
    this.ui = createUIActions(page, options);
  }

  /**
   * MCP-recorded: Navigate to Salesforce login page
   */
  async navigate(): Promise<void> {
    console.log(`🔐 Navigating to Salesforce login: ${config.baseURL}`);
    await this.ui.goto(config.baseURL, { timeout: 30000, waitUntil: 'domcontentloaded' });
    await this.ui.waitForPageLoad();
    console.log('✅ Login page loaded successfully');
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<void> {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickLoginButton();
  }

  /**
   * MCP-recorded: Login with user role (integrates with user management system)
   */
  async loginWithRole(role: string): Promise<void> {
    const user = getUserByRole(role);
    if (!user) {
      throw new Error(`User with role '${role}' not found in test users configuration`);
    }

    console.log(`🔐 Logging in with ${role} user: ${user.username}`);
    await this.fillUsername(user.username);
    await this.fillPassword(user.password);
    await this.clickLoginButton();
  }

  /**
   * MCP-recorded (2025-11-11): Fill username using role-based selector
   * Uses getByRole for resilient, accessibility-aligned selection
   */
  async fillUsername(username: string): Promise<void> {
    await this.ui.getByRole('textbox', { name: 'Username' }).fill(username);
    console.log(`✅ Filled username: ${username}`);
  }

  /**
   * Fill email field (alias for backward compatibility)
   */
  async fillEmail(email: string): Promise<void> {
    await this.fillUsername(email);
  }

  /**
   * MCP-recorded (2025-11-11): Fill password using role-based selector
   * Uses getByRole for resilient, accessibility-aligned selection
   */
  async fillPassword(password: string): Promise<void> {
    await this.ui.getByRole('textbox', { name: 'Password' }).fill(password);
    console.log('✅ Filled password');
  }

  /**
   * MCP-recorded (2025-11-11): Click login button using role-based selector
   * Uses getByRole for resilient, accessibility-aligned selection
   */
  async clickLoginButton(): Promise<void> {
    await this.ui.getByRole('button', { name: 'Log In' }).click();
    console.log('🔐 Clicked login button, waiting for navigation...');
  }

  /**
   * Click forgot password link
   */
  async clickForgotPassword(): Promise<void> {
    await this.ui.click(this.selectors.forgotPasswordLink);
  }

  /**
   * Check remember me checkbox
   */
  async checkRememberMe(): Promise<void> {
    await this.ui.click(this.selectors.rememberMeCheckbox);
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    return await this.ui.getText(this.selectors.errorMessage);
  }

  /**
   * Get success message text
   */
  async getSuccessMessage(): Promise<string> {
    return await this.ui.getText(this.selectors.successMessage);
  }

  /**
   * Check if error message is visible
   */
  async isErrorMessageVisible(): Promise<boolean> {
    return await this.ui.isVisible(this.selectors.errorMessage);
  }

  /**
   * Check if success message is visible
   */
  async isSuccessMessageVisible(): Promise<boolean> {
    return await this.ui.isVisible(this.selectors.successMessage);
  }

  /**
   * Check if loading spinner is visible
   */
  async isLoadingVisible(): Promise<boolean> {
    return await this.ui.isVisible(this.selectors.loadingSpinner);
  }

  /**
   * MCP-recorded: Wait for login page to load completely
   */
  async waitForPageLoad(): Promise<void> {
    await this.ui.waitForPageLoad(APP_CONSTANTS.TIMEOUTS.LONG);
    await this.ui.waitForVisible(this.selectors.usernameInput, APP_CONSTANTS.TIMEOUTS.MEDIUM);
    await this.ui.waitForVisible(this.selectors.passwordInput, APP_CONSTANTS.TIMEOUTS.MEDIUM);
    await this.ui.waitForVisible(this.selectors.loginButton, APP_CONSTANTS.TIMEOUTS.MEDIUM);
    await this.ui.waitForLoadersToDisappear(
      [this.selectors.loadingSpinner],
      APP_CONSTANTS.TIMEOUTS.MEDIUM
    );
  }

  /**
   * Perform login and verify success
   */
  async loginAndVerify(email: string, password: string): Promise<void> {
    await this.login(email, password);
    await this.verifyLoginSuccess();
  }

  /**
   * MCP-recorded (2025-11-11): Verify login page loaded with web-first assertions
   * Uses role-based selectors for robust verification
   */
  async verifyLoginPageLoaded(): Promise<void> {
    try {
      // Wait for loaders to disappear first
      await this.ui.waitForLoadersToDisappear(
        [this.selectors.loadingSpinner],
        APP_CONSTANTS.TIMEOUTS.MEDIUM
      );

      // Verify login form elements using MCP-recorded role-based selectors (web-first assertions)
      await expect(this.ui.getByRole('textbox', { name: 'Username' })).toBeVisible({
        timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
      });
      await expect(this.ui.getByRole('textbox', { name: 'Password' })).toBeVisible({
        timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
      });
      await expect(this.ui.getByRole('button', { name: 'Log In' })).toBeVisible({
        timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
      });

      // Verify URL pattern (web-first assertion)
      await expect(this.page).toHaveURL(/salesforce\.com|force\.com/);
      await expect(this.page).not.toHaveURL(/\/one\/|\/lightning\//);

      // Verify page title
      await expect(this.page).toHaveTitle(/Login.*Salesforce/i);

      console.log('✅ Login page loaded successfully');
    } catch (error) {
      await this.takeScreenshot('login-page-load-failure');
      throw new Error(
        `Login page verification failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * MCP-recorded (2025-11-11): Verify login form elements with web-first assertions
   * Uses role-based selectors for resilient verification
   */
  async verifyLoginFormElements(): Promise<void> {
    // Use web-first assertions with role-based selectors (auto-retrying)
    await expect(this.ui.getByRole('textbox', { name: 'Username' })).toBeVisible();
    await expect(this.ui.getByRole('textbox', { name: 'Password' })).toBeVisible();
    await expect(this.ui.getByRole('button', { name: 'Log In' })).toBeVisible();

    console.log('✅ Login form elements verified');
  }

  /**
   * MCP-recorded (2025-11-11): Verify login success with web-first assertions
   * Uses role-based selectors for robust verification
   */
  async verifyLoginSuccess(): Promise<void> {
    try {
      // Wait for navigation away from login page (web-first assertion)
      await expect(this.page).not.toHaveURL(/\/login/, { timeout: 30000 });

      // Verify we're on Lightning Experience (web-first assertion)
      await expect(this.page).toHaveURL(/lightning\.force\.com/, { timeout: 30000 });

      // Wait for loaders to disappear
      await this.ui.waitForLoadersToDisappear(
        [this.selectors.loadingSpinner],
        APP_CONSTANTS.TIMEOUTS.MEDIUM
      );

      // Verify key navigation elements using MCP-recorded role-based selectors (web-first assertions)
      await expect(this.ui.getByRole('button', { name: 'App Launcher' })).toBeVisible({
        timeout: APP_CONSTANTS.TIMEOUTS.LONG,
      });
      await expect(this.ui.getByRole('heading', { name: 'Sales', level: 1 })).toBeVisible({
        timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
      });
      await expect(this.ui.getByRole('link', { name: 'Home' })).toBeVisible({
        timeout: APP_CONSTANTS.TIMEOUTS.MEDIUM,
      });

      // Verify page title (web-first assertion)
      await expect(this.page).toHaveTitle(/Home.*Salesforce/i);

      console.log('✅ Login successful - verified on Salesforce Home');
    } catch (error) {
      await this.takeScreenshot('login-success-failure');
      throw new Error(
        `Login success verification failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Perform login and verify error
   */
  async loginAndVerifyError(email: string, password: string, expectedError: string): Promise<void> {
    await this.login(email, password);
    await this.verifyLoginError(expectedError);
  }

  /**
   * Verify login error with robust checks
   */
  async verifyLoginError(expectedError?: string): Promise<void> {
    try {
      await this.ui.waitForVisible(this.selectors.errorMessage, 15000);
      const errorMessage = await this.getErrorMessage();
      expect(errorMessage).toBeTruthy();

      if (expectedError) {
        expect(errorMessage.toLowerCase()).toContain(expectedError.toLowerCase());
      } else {
        expect(errorMessage.toLowerCase()).toMatch(/(invalid|incorrect|wrong|error)/);
      }

      console.log('✅ Login error verified');
    } catch (error) {
      await this.takeScreenshot('login-error-verification-failure');
      throw new Error(
        `Login error verification failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * MCP-recorded: Clear login form
   */
  async clearForm(): Promise<void> {
    await this.ui.fill(this.selectors.usernameInput, '');
    await this.ui.fill(this.selectors.passwordInput, '');
  }

  /**
   * MCP-recorded: Get current username value
   */
  async getUsernameValue(): Promise<string> {
    return (await this.ui.getAttribute(this.selectors.usernameInput, 'value')) || '';
  }

  /**
   * Get current email value (alias for backward compatibility)
   */
  async getEmailValue(): Promise<string> {
    return await this.getUsernameValue();
  }

  /**
   * Get current password value (masked)
   */
  async getPasswordValue(): Promise<string> {
    return (await this.ui.getAttribute(this.selectors.passwordInput, 'value')) || '';
  }

  /**
   * Take screenshot of login form
   */
  async takeScreenshot(name: string = 'login-page'): Promise<void> {
    await this.ui.takeScreenshot(name);
  }

  /**
   * Check if login button is enabled
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    const isDisabled = await this.ui.getAttribute(this.selectors.loginButton, 'disabled');
    return !isDisabled;
  }

  /**
   * Wait for login button to be enabled
   */
  async waitForLoginButtonEnabled(): Promise<void> {
    await this.ui.waitForVisible('[type="submit"]');
    await this.ui.waitForFunction(() => {
      const button = document.querySelector('[type="submit"]') as HTMLButtonElement;
      return button && !button.disabled;
    });
  }
}
