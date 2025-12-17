import { Before, After, BeforeAll, AfterAll, setDefaultTimeout } from '@cucumber/cucumber';
import * as fs from 'fs';
import * as path from 'path';
import { CustomWorld } from '../../src/world';
import { FILE_PATHS } from '../../src/constants';
import { UIActionEvidenceEntry } from '../../src/utils/uiActions';

/**
 * Common Test Hooks
 * Global setup/teardown that applies to all test scenarios
 */

// Set default timeout for all steps
setDefaultTimeout(60000);

// Track if global setup has been logged for this worker
let isWorkerInitialized = false;
let isWorkerCleanedUp = false;
const workerId = process.env.CUCUMBER_WORKER_ID || 'main';

// Global setup - runs once before all tests in this worker
BeforeAll(async function () {
  if (!isWorkerInitialized) {
    // Only log for main worker or first execution to reduce noise
    if (workerId === 'main' || workerId === '0') {
      console.log('🚀 Starting test execution...');
    }

    // Global setup can be added here
    // - Test environment preparation
    // - Global configuration loading
    // - External service connections
    // - Test data seeding
    // - Report directory setup

    if (workerId === 'main' || workerId === '0') {
      console.log('✅ Global test setup complete');
    }
    isWorkerInitialized = true;
  }
});

// Global teardown - runs once after all tests in this worker
AfterAll(async function () {
  if (!isWorkerCleanedUp) {
    // Only log for main worker or first execution to reduce noise
    if (workerId === 'main' || workerId === '0') {
      console.log('🛑 Finishing test execution...');
    }

    // Global cleanup can be added here
    // - Test environment cleanup
    // - External service disconnection
    // - Final report generation
    // - Test artifacts archiving

    if (workerId === 'main' || workerId === '0') {
      console.log('✅ Global test cleanup complete');
    }
    isWorkerCleanedUp = true;
  }
});

// Scenario-level hooks that apply to all scenarios
Before(async function (this: any, scenario: any) {
  const scenarioName = scenario?.pickle?.name || scenario?.name || 'Unknown Scenario';
  console.log(`📋 Starting scenario: "${scenarioName}"`);

  // Store scenario name and start time in context for After hook
  this.currentScenarioName = scenarioName;
  this.scenarioStartTime = Date.now();

  // Common scenario setup can be added here
  // - Scenario-specific data preparation
  // - Test context initialization
  // - Logging setup
});

After(async function (
  this: CustomWorld & { scenarioStartTime?: number; currentScenarioName?: string },
  scenario: any
) {
  const duration = Date.now() - (this.scenarioStartTime || Date.now());
  const status = scenario?.result?.status || 'unknown';
  const scenarioName =
    scenario?.pickle?.name || scenario?.name || this.currentScenarioName || 'Unknown Scenario';

  if (status === 'failed' && this.page) {
    await attachFinalFailureScreenshot.call(this, scenarioName);
  }

  persistScenarioEvidence(this, scenarioName, status);

  console.log(`📋 Finished scenario: "${scenarioName}" (${status}) - ${duration}ms`);

  // Common scenario cleanup can be added here
});

async function attachFinalFailureScreenshot(
  this: CustomWorld,
  scenarioName: string
): Promise<void> {
  const safeName = slugify(scenarioName);
  const screenshotDir = path.join(process.cwd(), FILE_PATHS.SCREENSHOTS);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${safeName}-failure-${timestamp}.png`;
  const absolutePath = path.join(screenshotDir, filename);

  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  try {
    const buffer = await this.page!.screenshot({ path: absolutePath, fullPage: true });
    const relativePath = path.relative(process.cwd(), absolutePath);
    const entry: UIActionEvidenceEntry = {
      type: 'screenshot',
      label: 'Failure state',
      path: relativePath,
      timestamp: new Date().toISOString(),
    };
    this.addEvidence(entry);

    if (this.attach) {
      try {
        await this.attach(buffer, 'image/png');
      } catch (error) {
        console.log(
          `⚠️ Unable to attach failure screenshot: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
  } catch (error) {
    console.log(
      `⚠️ Failure screenshot capture failed: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

function persistScenarioEvidence(world: CustomWorld, scenarioName: string, status: string): void {
  if (!world.evidence.length) {
    return;
  }

  const evidenceDir = path.join(process.cwd(), 'reports', 'evidence');

  if (!fs.existsSync(evidenceDir)) {
    fs.mkdirSync(evidenceDir, { recursive: true });
  }

  const evidencePayload = {
    scenario: scenarioName,
    status,
    capturedAt: new Date().toISOString(),
    evidence: world.evidence,
  };

  const filename = `${slugify(scenarioName)}.json`;
  fs.writeFileSync(path.join(evidenceDir, filename), JSON.stringify(evidencePayload, null, 2));
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 120);
}

// Specialized hooks for different test categories
Before({ tags: '@smoke' }, async function (this: any, scenario: any) {
  const scenarioName = scenario?.pickle?.name || scenario?.name || this.scenarioId || 'Unknown';
  console.log(`🚀 Smoke test preparation for scenario: "${scenarioName}"`);
});

Before({ tags: '@regression' }, async function (this: any, scenario: any) {
  const scenarioName = scenario?.pickle?.name || scenario?.name || this.scenarioId || 'Unknown';
  console.log(`🔄 Regression test preparation for scenario: "${scenarioName}"`);
});

Before({ tags: '@flaky' }, async function (this: any, scenario: any) {
  const scenarioName = scenario?.pickle?.name || scenario?.name || this.scenarioId || 'Unknown';
  console.log(`⚠️ Flaky test preparation for scenario: "${scenarioName}"`);
  // Additional retry logic or special handling for flaky tests
});

After({ tags: '@flaky' }, async function (this: any, scenario: any) {
  const scenarioName = scenario?.pickle?.name || scenario?.name || this.scenarioId || 'Unknown';
  console.log(`⚠️ Flaky test cleanup for scenario: "${scenarioName}"`);
});
