const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const dotenv = require('dotenv');

class HealthChecker {
  constructor() {
    this.loadedEnvFile = this.loadEnvironmentConfig();
    this.userFixturesAvailable = this.hasUserFixtures();
    this.results = {
      timestamp: new Date().toISOString(),
      system: this.checkSystem(),
      dependencies: this.checkDependencies(),
      environment: this.checkEnvironment(),
      configuration: this.checkConfiguration(),
      reports: [],
      recommendations: []
    };
  }

  loadEnvironmentConfig() {
    try {
      const envDir = path.join(process.cwd(), 'config', 'env');
      const envArg = process.argv.find(arg => arg.startsWith('--env='))?.split('=')[1] || 'default';

      const candidates = [`.env.${envArg}`, '.env.local', '.env.test', '.env.ci', '.env.default'];

      for (const file of candidates) {
        const filePath = path.join(envDir, file);
        if (fs.existsSync(filePath)) {
          dotenv.config({ path: filePath });
          return filePath;
        }
      }
    } catch (error) {
      console.log(`⚠️ Unable to load environment configuration: ${error instanceof Error ? error.message : String(error)}`);
    }

    return null;
  }

  checkSystem() {
    const systemInfo = {
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      npmVersion: this.getCmdVersion('npm --version'),
      playwrightVersion: this.getPackageVersion('playwright'),
      cucumberVersion: this.getPackageVersion('@cucumber/cucumber'),
      cpuCores: require('os').cpus().length,
      totalMemory: Math.round(require('os').totalmem() / (1024 * 1024 * 1024)) + ' GB',
      freeMemory: Math.round(require('os').freemem() / (1024 * 1024 * 1024)) + ' GB'
    };

    return {
      ...systemInfo,
      status: 'healthy',
      issues: []
    };
  }

  checkDependencies() {
    const criticalDeps = [
      'playwright',
      '@cucumber/cucumber',
      'typescript',
      'cross-env'
    ];

    const issues = [];
    const installed = [];

    criticalDeps.forEach(dep => {
      try {
        const version = this.getPackageVersion(dep);
        if (version) {
          installed.push(`${dep}@${version}`);
        } else {
          issues.push(`Missing critical dependency: ${dep}`);
        }
      } catch (error) {
        issues.push(`Failed to check ${dep}: ${error.message}`);
      }
    });

    return {
      criticalDeps,
      installed,
      status: issues.length === 0 ? 'healthy' : 'warning',
      issues
    };
  }

  checkEnvironment() {
    const requiredEnvVars = ['BASE_URL', 'API_BASE_URL', 'APP_USERNAME', 'APP_PASSWORD'];
    const optionalEnvVars = ['BROWSER', 'HEADLESS', 'TIMEOUT'];

    const issues = [];
    const present = [];
    const missing = [];

    // Check required environment variables
    requiredEnvVars.forEach(envVar => {
      const isCredentialVar = envVar === 'APP_USERNAME' || envVar === 'APP_PASSWORD';
      const valuePresent = !!process.env[envVar];

      if (valuePresent) {
        present.push(envVar);
        return;
      }

      if (isCredentialVar && this.userFixturesAvailable) {
        // handled later as fixture-based credentials
        return;
      } else {
        missing.push(envVar);
        issues.push(`Missing required environment variable: ${envVar}`);
      }
    });

    const usernamePresent = !!process.env.APP_USERNAME;
    const passwordPresent = !!process.env.APP_PASSWORD;

    if ((usernamePresent && !passwordPresent) || (!usernamePresent && passwordPresent)) {
      issues.push('Partial credentials detected: set both APP_USERNAME and APP_PASSWORD or remove them to rely on src/utils/users.ts');
      missing.push(usernamePresent ? 'APP_PASSWORD' : 'APP_USERNAME');
    }

    if (!usernamePresent && !passwordPresent && this.userFixturesAvailable) {
      present.push('Credentials from src/utils/users.ts');
    }

    // Check for environment file
    const envFiles = ['.env.default', '.env.local', '.env.test', '.env.ci'];
    const envDirectory = path.join(process.cwd(), 'config', 'env');
    const envFileFound = envFiles.some(file => fs.existsSync(path.join(envDirectory, file)));

    if (!envFileFound) {
      issues.push('No environment file found in config/env/ directory');
    }

    if (this.loadedEnvFile) {
      present.push(`Loaded from ${path.relative(process.cwd(), this.loadedEnvFile)}`);
    }

    return {
      requiredVars: requiredEnvVars,
      optionalVars: optionalEnvVars,
      present,
      missing,
      envFileFound,
      loadedEnvFile: this.loadedEnvFile ? path.relative(process.cwd(), this.loadedEnvFile) : null,
      status: missing.length === 0 && issues.every(issue => !issue.includes('Partial credentials')) && envFileFound ? 'healthy' : 'error',
      issues
    };
  }

  checkConfiguration() {
    const issues = [];
    const checks = [];

    // Check if cucumber.js exists and is valid
    try {
      if (fs.existsSync('cucumber.js')) {
        const cucumberConfig = require(path.join(process.cwd(), 'cucumber.js'));
        checks.push('✅ cucumber.js configuration file exists');

        // Check parallel workers configuration
        if (cucumberConfig.default && cucumberConfig.default.parallel) {
          checks.push(`✅ Parallel workers configured: ${cucumberConfig.default.parallel}`);
        }

        // Check timeout settings
        if (cucumberConfig.default && cucumberConfig.default.timeout) {
          checks.push(`✅ Scenario timeout configured: ${cucumberConfig.default.timeout}ms`);
        }
      } else {
        issues.push('Missing cucumber.js configuration file');
      }
    } catch (error) {
      issues.push(`Invalid cucumber.js configuration: ${error.message}`);
    }

    // Check if test directories exist
    const testDirs = ['tests/features', 'tests/steps', 'tests/hooks'];
    testDirs.forEach(dir => {
      if (fs.existsSync(dir)) {
        checks.push(`✅ ${dir} directory exists`);
      } else {
        issues.push(`Missing test directory: ${dir}`);
      }
    });

    // Check Playwright configuration
    if (fs.existsSync('config/playwright.config.ts')) {
      checks.push('✅ Playwright configuration exists');
    } else {
      issues.push('Missing Playwright configuration');
    }

    return {
      checks,
      status: issues.length === 0 ? 'healthy' : 'warning',
      issues
    };
  }

  getCmdVersion(command) {
    try {
      return execSync(command, { encoding: 'utf8' }).trim();
    } catch (error) {
      return 'unknown';
    }
  }

  getPackageVersion(packageName) {
    try {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const version = packageJson.dependencies?.[packageName] ||
                     packageJson.devDependencies?.[packageName];
      return version ? version.replace('^', '') : null;
    } catch (error) {
      return null;
    }
  }

  generateRecommendations() {
    const recommendations = [];

    if (this.results.environment.status !== 'healthy') {
      recommendations.push('🔧 Configure environment variables in config/env/.env files');
    }

    if (this.results.dependencies.status !== 'healthy') {
      recommendations.push('📦 Install missing dependencies with npm install');
    }

    if (this.results.system.cpuCores < 4) {
      recommendations.push('⚡ Consider reducing parallel workers in cucumber.js for better performance');
    }

    if (this.results.system.freeMemory < 2) {
      recommendations.push('💾 Low memory detected - consider closing other applications');
    }

    const totalMemoryGB = parseInt(this.results.system.totalMemory);
    if (totalMemoryGB < 8) {
      recommendations.push('🖥️  Consider upgrading RAM for better parallel execution performance');
    }

    return recommendations;
  }

  hasUserFixtures() {
    try {
      const usersFile = path.join(process.cwd(), 'src', 'utils', 'users.ts');
      if (!fs.existsSync(usersFile)) {
        return false;
      }

      const content = fs.readFileSync(usersFile, 'utf8');
      const hasUsername = /username\s*:\s*['"`][^'"`]+['"`]/.test(content);
      const hasPassword = /password\s*:\s*['"`][^'"`]+['"`]/.test(content);

      return hasUsername && hasPassword;
    } catch (error) {
      console.log(`⚠️ Unable to verify test user fixtures: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }

  async run() {
    console.log('🔍 Running health check...\n');

    // System information
    console.log('💻 System Information:');
    console.log(`   Platform: ${this.results.system.platform}`);
    console.log(`   Node.js: ${this.results.system.nodeVersion}`);
    console.log(`   CPU Cores: ${this.results.system.cpuCores}`);
    console.log(`   Memory: ${this.results.system.freeMemory} / ${this.results.system.totalMemory} free\n`);

    // Dependencies check
    console.log('📦 Dependencies:');
    if (this.results.dependencies.installed.length > 0) {
      this.results.dependencies.installed.forEach(dep => console.log(`   ✅ ${dep}`));
    }
    if (this.results.dependencies.issues.length > 0) {
      this.results.dependencies.issues.forEach(issue => console.log(`   ❌ ${issue}`));
    }
    console.log('');

    // Environment check
    console.log('🌍 Environment:');
    if (this.results.environment.present.length > 0) {
      this.results.environment.present.forEach(env => {
        if (env.startsWith('Loaded from')) {
          console.log(`   📁 ${env}`);
        } else if (env.includes('src/utils/users.ts')) {
          console.log(`   ✅ ${env}`);
        } else {
          console.log(`   ✅ ${env}`);
        }
      });
    }
    if (this.results.environment.missing.length > 0) {
      this.results.environment.missing.forEach(env => console.log(`   ❌ Missing: ${env}`));
    }
    if (!this.results.environment.envFileFound) {
      console.log('   ❌ No environment file found');
    }
    console.log('');

    // Configuration check
    console.log('⚙️  Configuration:');
    this.results.configuration.checks.forEach(check => console.log(`   ${check}`));
    if (this.results.configuration.issues.length > 0) {
      this.results.configuration.issues.forEach(issue => console.log(`   ❌ ${issue}`));
    }
    console.log('');

    // Recommendations
    const recommendations = this.generateRecommendations();
    if (recommendations.length > 0) {
      console.log('💡 Recommendations:');
      recommendations.forEach(rec => console.log(`   ${rec}`));
      console.log('');
    }

    // Overall status
    const statuses = [
      this.results.system.status,
      this.results.dependencies.status,
      this.results.environment.status,
      this.results.configuration.status
    ];

    let overallStatus = 'healthy';
    if (statuses.includes('error')) {
      overallStatus = 'error';
    } else if (statuses.includes('warning')) {
      overallStatus = 'warning';
    }

    console.log(`🏥 Overall Health: ${overallStatus.toUpperCase()}`);

    // Save results
    const resultsPath = 'reports/health-check.json';
    const dir = path.dirname(resultsPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.results.recommendations = recommendations;
    this.results.overallStatus = overallStatus;

    fs.writeFileSync(resultsPath, JSON.stringify(this.results, null, 2));
    console.log(`📄 Detailed results saved to: ${resultsPath}`);

    return overallStatus;
  }
}

// Main execution
if (require.main === module) {
  const checker = new HealthChecker();
  checker.run().catch(error => {
    console.error('💥 Health check failed:', error);
    process.exit(1);
  });
}

module.exports = HealthChecker;
