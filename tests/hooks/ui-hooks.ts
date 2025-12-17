import { Before, After } from '@cucumber/cucumber';
import { config } from '../../config/config';
import { CustomWorld } from '../../src/world';

/**
 * UI Test Hooks
 * Handles browser setup, teardown, and UI-specific test lifecycle
 */

Before({ tags: '@ui' }, async function (this: CustomWorld, scenario: any) {
  // Get scenario name from the scenario parameter passed to the Before hook
  const scenarioName = scenario?.pickle?.name || scenario?.name || 'Unknown';
  console.log(`🔧 UI test setup for scenario: "${scenarioName}"`);

  // Initialize browser and page for UI testing
  await this.initBrowser();

  // Navigate to the base URL automatically for all UI tests
  if (this.page && config.baseURL) {
    console.log(`🌐 Navigating to base URL: ${config.baseURL}`);
    try {
      await this.page.goto(config.baseURL, { waitUntil: 'networkidle' });
      console.log(`✅ Successfully navigated to base URL`);

      // Initialize LoginPage for verification (only if needed for login-related tests)
      if (scenarioName && /login|salesforce/i.test(scenarioName)) {
        const { LoginPage } = await import('../../src/pages/LoginPage');
        const loginPage = new LoginPage(this.page, this.getUiActionOptions());
        await loginPage.waitForPageLoad();
        console.log(`✅ Login page elements verified after navigation`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`❌ Failed to navigate to base URL: ${errorMessage}`);
      throw new Error(`Base URL navigation failed: ${errorMessage}`);
    }
  } else {
    throw new Error('Page not initialized or baseURL not configured');
  }

  console.log(`✅ UI test setup complete for scenario: "${scenarioName}"`);
});

After({ tags: '@ui' }, async function (this: any, scenario: any) {
  const scenarioName = scenario?.pickle?.name || scenario?.name || this.scenarioId || 'Unknown';
  console.log(`🧹 UI test cleanup for scenario: "${scenarioName}"`);

  // Clean up browser resources
  await this.cleanupBrowser();

  console.log(`✅ UI test cleanup complete for scenario: "${scenarioName}"`);
});
