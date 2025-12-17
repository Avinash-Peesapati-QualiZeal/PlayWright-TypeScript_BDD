const os = require('os');

// Dynamic worker scaling based on CPU cores
const cpuCount = os.cpus().length;
const optimalWorkers = Math.min(Math.max(Math.floor(cpuCount / 2), 2), 8); // 2-8 workers

// Detect when a specific feature file (no wildcard) is being executed directly
const isSpecificFeatureRun = process.argv.some(
  arg => /\.feature$/i.test(arg) && !arg.includes('*')
);
const resolvedParallel = isSpecificFeatureRun ? 1 : optimalWorkers;

// Exponential backoff calculator
const calculateBackoff = attempt => Math.min(1000 * Math.pow(2, attempt), 8000);

module.exports = {
  default: {
    require: [
      'src/world.ts',
      'tests/hooks/**/*.ts', // ✅ Load hooks first
      'src/**/*.ts',
      'tests/steps/**/*.ts',
    ],
    format: [
      'progress-bar',
      '@cucumber/pretty-formatter',
      'json:reports/cucumber-report.json',
      'junit:reports/junit-report.xml',
      'html:reports/html-report/index.html',
      'message:reports/cucumber-messages.ndjson',
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      retry: {
        count: attempt => {
          // Different retry strategies based on tags
          const isFlaky =
            process.argv.includes('--tags') && process.argv.some(arg => arg.includes('@flaky'));
          const isUnstable =
            process.argv.includes('--tags') && process.argv.some(arg => arg.includes('@unstable'));
          const isApiTest =
            process.argv.includes('--tags') && process.argv.some(arg => arg.includes('@api'));

          if (isFlaky || isUnstable) return 3;
          if (isApiTest) return 2; // Network issues are common with APIs
          return 1;
        },
        backoff: calculateBackoff,
      },
    },

    requireModule: ['ts-node/register', 'tsconfig-paths/register'],
    tags: 'not @ignore',
    timeout: 180000, // 3 minutes total scenario timeout
    stepTimeout: 45000, // 45 seconds per step
    parallel: resolvedParallel, // Dynamic scaling based on CPU cores (force sequential for single-file runs)
    retry: 2, // Default retry with intelligent backoff
    retryTagFilter: '@flaky or @unstable',
    strict: true, // Fail on undefined or pending steps
    worldParameters: {
      attach: () => {},
      log: console.log,
    },
    exit: true, // Exit process after completion
    failFast: process.env.CI === 'true', // Fail fast in CI, full run locally
    order: 'random', // Randomize scenario order for better distribution
  },

  // CI-specific configuration for faster feedback
  ci: {
    require: [
      'src/world.ts',
      'tests/hooks/**/*.ts', // ✅ Load hooks first
      'src/**/*.ts',
      'tests/steps/**/*.ts',
    ],
    format: ['json:reports/cucumber-report.json', 'junit:reports/junit-report.xml'],
    formatOptions: {
      snippetInterface: 'async-await',
    },
    requireModule: ['ts-node/register', 'tsconfig-paths/register'],
    tags: 'not @ignore and not @skip-ci',
    timeout: 120000,
    stepTimeout: 30000,
    parallel: resolvedParallel,
    retry: 1,
    retryTagFilter: '@flaky',
    strict: true,
    exit: true,
    failFast: true,
    worldParameters: {
      attach: () => {},
      log: () => {},
    },
  },

  // Debug configuration for local development
  debug: {
    require: [
      'src/world.ts',
      'tests/hooks/**/*.ts', // ✅ Load hooks first
      'src/**/*.ts',
      'tests/steps/**/*.ts',
    ],
    format: [
      'progress-bar',
      '@cucumber/pretty-formatter',
      'json:reports/cucumber-report.json',
      'html:reports/html-report/index.html',
      'junit:reports/junit-report.xml',
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      retry: {
        count: 0, // No retries in debug mode
        backoff: () => 0,
      },
    },
    requireModule: ['ts-node/register', 'tsconfig-paths/register'],
    tags: 'not @ignore',
    timeout: 300000, // 5 minutes for debugging
    stepTimeout: 120000, // 2 minutes per step in debug
    parallel: 1, // Sequential execution for debugging - prevents duplicate global hooks
    retry: 0,
    strict: false,
    exit: false, // Keep process alive for debugging
    worldParameters: {
      attach: console.log,
      log: console.log,
    },
    order: 'defined', // Keep scenarios in defined order for debugging
  },

  // Single feature profile for running individual feature files
  single: {
    require: [
      'src/world.ts',
      'tests/hooks/**/*.ts', // ✅ Load hooks first
      'src/**/*.ts',
      'tests/steps/**/*.ts',
    ],
    format: [
      'progress-bar',
      '@cucumber/pretty-formatter',
      'json:reports/cucumber-report.json',
      'html:reports/html-report/index.html',
      'junit:reports/junit-report.xml',
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      retry: {
        count: 1,
        backoff: calculateBackoff,
      },
    },
    requireModule: ['ts-node/register', 'tsconfig-paths/register'],
    tags: 'not @ignore',
    timeout: 180000, // 3 minutes total scenario timeout
    stepTimeout: 60000, // 60 seconds per step for single features
    parallel: 1, // Sequential execution for single feature - prevents duplicate global hooks
    retry: 1,
    strict: true,
    exit: true,
    worldParameters: {
      attach: () => {},
      log: console.log,
    },
    order: 'defined', // Keep scenarios in defined order
  },
};
