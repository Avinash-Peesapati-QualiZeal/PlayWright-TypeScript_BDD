import { Given } from '@cucumber/cucumber';
import { CustomWorld } from '../../../src/world';
import { testDataManager } from '../../../src/utils/testDataManager';

// ========================
// COMMON SALESFORCE STEPS
// ========================

Given('I have loaded test data for {string}', async function (this: CustomWorld, testCaseName: string) {
  // Load test data using testDataManager
  this.currentTestData = testDataManager.getByTestCaseName(testCaseName);
  if (!this.currentTestData) {
    throw new Error(`Test data not found for TestCaseName: ${testCaseName}`);
  }

  console.log(`📋 Loaded test data for: ${testCaseName}`);
});
