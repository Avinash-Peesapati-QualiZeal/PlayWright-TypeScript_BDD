import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { LoginPage } from '../../../src/pages/LoginPage';
import { CustomWorld } from '../../../src/world';

// Initialize page objects locally in this step file
let loginPage: LoginPage;

// ========================
// SALESFORCE LOGIN SCENARIOS
// ========================

Given('I am on the Salesforce login page', async function (this: CustomWorld) {
  // Initialize LoginPage on-demand
  if (!this.page) throw new Error('Page not initialized');
  loginPage = new LoginPage(this.page, this.getUiActionOptions());

  // Navigation is already handled by Before hook, just verify we're on the right page
  await loginPage.verifyLoginPageLoaded();

  console.log('🔐 Salesforce login page verified (navigation handled by Before hook)');
});

When('I login as an admin user', async function (this: CustomWorld) {
  // Initialize LoginPage on-demand
  if (!loginPage) {
    if (!this.page) throw new Error('Page is not initialized');
    loginPage = new LoginPage(this.page, this.getUiActionOptions());
  }
  // Use MCP-generated method with user management system
  await loginPage.loginWithRole('admin');
  await loginPage.verifyLoginSuccess();
});

When('I login as a sales representative', async function (this: CustomWorld) {
  // Initialize LoginPage on-demand
  if (!loginPage) {
    if (!this.page) throw new Error('Page is not initialized');
    loginPage = new LoginPage(this.page, this.getUiActionOptions());
  }
  await loginPage.navigate();
  await loginPage.verifyLoginPageLoaded();

  // Use MCP-generated method with user management system
  await loginPage.loginWithRole('sales representative');
  await loginPage.verifyLoginSuccess();
});
