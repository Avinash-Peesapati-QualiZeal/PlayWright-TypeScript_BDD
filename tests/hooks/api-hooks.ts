import { Before, After } from '@cucumber/cucumber';

/**
 * API Test Hooks
 * Handles API client setup, teardown, and API-specific test lifecycle
 */

Before({ tags: '@api' }, async function (this: any) {
  console.log(`🔧 API test setup for scenario: ${this.scenarioId}`);

  // API-specific setup can be added here
  // - API client configuration
  // - Authentication token setup
  // - Base URL configuration
  // - API test data preparation
  // - Request/response logging setup

  console.log(`✅ API test setup complete for scenario: ${this.scenarioId}`);
});

After({ tags: '@api' }, async function (this: any) {
  console.log(`🧹 API test cleanup for scenario: ${this.scenarioId}`);

  // API-specific cleanup can be added here
  // - Test data cleanup
  // - API client disposal
  // - Response cache clearing
  // - Authentication cleanup

  console.log(`✅ API test cleanup complete for scenario: ${this.scenarioId}`);
});

// Specialized hooks for different API test types
Before({ tags: '@api and @smoke' }, async function (this: any) {
  console.log(`🚀 Smoke test API setup for scenario: ${this.scenarioId}`);
  // Additional setup for smoke tests
});

Before({ tags: '@api and @integration' }, async function (this: any) {
  console.log(`🔗 Integration test API setup for scenario: ${this.scenarioId}`);
  // Additional setup for integration tests
});

Before({ tags: '@api and @performance' }, async function (this: any) {
  console.log(`⚡ Performance test API setup for scenario: ${this.scenarioId}`);
  // Additional setup for performance tests
});
