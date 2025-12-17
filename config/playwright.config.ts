import { defineConfig, devices } from '@playwright/test';
import { config } from './config';

export default defineConfig({
  testDir: './tests',

  // Timeout settings
  timeout: config.timeout,
  expect: {
    timeout: 10000,
  },

  // Run tests in files in parallel
  fullyParallel: true,

  // Fail the build on CI if you accidentally left test.only in the source code.
  forbidOnly: !!process.env.CI,

  // Retry on CI only
  retries: process.env.CI ? 2 : 0,

  // Opt out of parallel tests on CI
  workers: process.env.CI ? 1 : undefined,

  // Reporter to use
  reporter: [
    ['html', { outputFolder: 'reports/playwright-report' }],
    ['json', { outputFile: 'reports/playwright-results.json' }],
    ['junit', { outputFile: 'reports/junit-results.xml' }],
  ],

  // Shared settings for all the projects below
  use: {
    baseURL: config.baseURL,
    headless: config.headless,
    viewport: { width: config.viewportWidth, height: config.viewportHeight },
    actionTimeout: config.timeout,
    navigationTimeout: config.timeout,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',

    // Slow down actions for debugging
    launchOptions: {
      slowMo: config.slowMo,
    },
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    }
  ],

  // Folder for test artifacts such as screenshots, videos, traces, etc.
  outputDir: 'src/resources/screenshots',

  // Run your local dev server before starting the tests
  webServer: undefined,
});
