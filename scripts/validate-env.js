const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

class EnvironmentValidator {
  constructor() {
    this.envConfig = this.loadEnvironmentConfig();
    this.issues = [];
    this.warnings = [];
    this.validations = [];
    this.userFixturesAvailable = this.detectUserFixtures();
  }

  loadEnvironmentConfig() {
    // Try multiple environment files in order of priority
    const envFiles = [
      'config/env/.env.local',
      'config/env/.env.test',
      'config/env/.env.ci',
      'config/env/.env.staging',
      'config/env/.env.production',
      'config/env/.env.default'
    ];

    let loadedFile = null;
    let loadedConfig = {};

    for (const envFile of envFiles) {
      if (fs.existsSync(envFile)) {
        const result = dotenv.config({ path: envFile });
        if (!result.error) {
          loadedFile = envFile;
          loadedConfig = result.parsed;
          console.log(`✅ Loaded environment file: ${envFile}`);
          break;
        } else {
          this.warnings.push(`Failed to parse ${envFile}: ${result.error.message}`);
        }
      }
    }

    if (!loadedFile) {
      this.issues.push('No valid environment file found');
      console.warn('⚠️  No environment file loaded');
    }

    return {
      file: loadedFile,
      config: loadedConfig
    };
  }

  validate() {
    console.log('🔍 Validating environment configuration...\n');

    // Required environment variables
    this.validateRequiredVariables();

    // URL validations
    this.validateUrls();

    // Number validations
    this.validateNumericValues();

    // Boolean validations
    this.validateBooleanValues();

    // File path validations
    this.validateFilePaths();

    // Security checks
    this.validateSecuritySettings();

    // Cross-reference validations
    this.validateCrossReferences();

    return {
      valid: this.issues.length === 0,
      loadedFile: this.envConfig.file,
      issues: this.issues,
      warnings: this.warnings,
      validations: this.validations
    };
  }

  validateRequiredVariables() {
    const requiredVars = [
      { name: 'BASE_URL', description: 'Base URL for web application' },
      { name: 'API_BASE_URL', description: 'Base URL for API endpoints' }
    ];

    requiredVars.forEach(({ name, description }) => {
      if (!process.env[name]) {
        this.issues.push(`Missing required variable: ${name} (${description})`);
      } else {
        this.validations.push(`✅ ${name}: Set (${description})`);
      }
    });

    const usernamePresent = !!process.env.APP_USERNAME;
    const passwordPresent = !!process.env.APP_PASSWORD;

    if (usernamePresent && passwordPresent) {
      this.validations.push('✅ APP_USERNAME/APP_PASSWORD: Set (environment variables)');
    } else if (!usernamePresent && !passwordPresent && this.userFixturesAvailable) {
      this.validations.push('✅ Credentials managed via src/utils/users.ts');
    } else if (!usernamePresent && !passwordPresent) {
      this.issues.push('Missing credentials: configure APP_USERNAME/APP_PASSWORD or add users to src/utils/users.ts');
    } else {
      this.issues.push('Partial credentials detected: APP_USERNAME and APP_PASSWORD must both be set, or remove them and rely on src/utils/users.ts');
    }
  }

  validateUrls() {
    const urlVars = ['BASE_URL', 'API_BASE_URL'];

    urlVars.forEach(varName => {
      const value = process.env[varName];
      if (value) {
        try {
          const url = new URL(value);
          if (!url.protocol.startsWith('http')) {
            this.warnings.push(`${varName} should use http/https protocol: ${value}`);
          } else {
            this.validations.push(`✅ ${varName}: Valid URL format`);
          }
        } catch (error) {
          this.issues.push(`${varName} is not a valid URL: ${value}`);
        }
      }
    });
  }

  validateNumericValues() {
    const numericVars = [
      { name: 'TIMEOUT', min: 1000, max: 300000, default: 30000 },
      { name: 'VIEWPORT_WIDTH', min: 320, max: 3840, default: 1280 },
      { name: 'VIEWPORT_HEIGHT', min: 240, max: 2160, default: 720 },
      { name: 'SLOW_MO', min: 0, max: 5000, default: 100 }
    ];

    numericVars.forEach(({ name, min, max, default: defaultValue }) => {
      const value = process.env[name];
      if (value) {
        const num = parseInt(value);
        if (isNaN(num)) {
          this.issues.push(`${name} must be a valid number: ${value}`);
        } else if (num < min || num > max) {
          this.warnings.push(`${name} should be between ${min}-${max}ms: ${value}`);
        } else {
          this.validations.push(`✅ ${name}: ${num} (within range ${min}-${max})`);
        }
      } else {
        this.validations.push(`ℹ️  ${name}: Using default ${defaultValue}`);
      }
    });
  }

  validateBooleanValues() {
    const booleanVars = [
      { name: 'HEADLESS', expectedValues: ['true', 'false'], default: 'false' }
    ];

    booleanVars.forEach(({ name, expectedValues, default: defaultValue }) => {
      const value = process.env[name];
      if (value) {
        if (!expectedValues.includes(value.toLowerCase())) {
          this.issues.push(`${name} must be one of: ${expectedValues.join(', ')}: ${value}`);
        } else {
          this.validations.push(`✅ ${name}: ${value}`);
        }
      } else {
        this.validations.push(`ℹ️  ${name}: Using default ${defaultValue}`);
      }
    });
  }

  validateFilePaths() {
    const pathVars = ['SCREENSHOT_DIR', 'REPORT_DIR'];

    pathVars.forEach(varName => {
      const value = process.env[varName];
      if (value) {
        const fullPath = path.resolve(value);
        const exists = fs.existsSync(fullPath);

        if (!exists) {
          try {
            fs.mkdirSync(fullPath, { recursive: true });
            this.validations.push(`✅ ${varName}: Directory created at ${fullPath}`);
          } catch (error) {
            this.warnings.push(`${varName}: Cannot create directory ${fullPath}: ${error.message}`);
          }
        } else {
          const isDir = fs.statSync(fullPath).isDirectory();
          if (!isDir) {
            this.issues.push(`${varName} is not a directory: ${fullPath}`);
          } else {
            this.validations.push(`✅ ${varName}: Valid directory`);
          }
        }
      }
    });
  }

  validateSecuritySettings() {
    // Check for hardcoded passwords in environment (should use placeholders)
    const sensitiveVars = ['APP_PASSWORD'];

    sensitiveVars.forEach(varName => {
      const value = process.env[varName];
      if (value) {
        if (value.length < 8) {
          this.warnings.push(`${varName} is too short (should be at least 8 characters)`);
        }

        // Check for common weak passwords
        const weakPasswords = ['password', '123456', 'admin', 'test'];
        if (weakPasswords.includes(value.toLowerCase())) {
          this.warnings.push(`${varName} contains a weak/common password`);
        }

        // Check if password contains both letters and numbers
        if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
          this.warnings.push(`${varName} should contain both letters and numbers`);
        }
      }
    });
  }

  validateCrossReferences() {
    // Validate that API_BASE_URL and BASE_URL have the same domain if needed
    const baseUrl = process.env.BASE_URL;
    const apiUrl = process.env.API_BASE_URL;

    if (baseUrl && apiUrl) {
      try {
        const baseDomain = new URL(baseUrl).hostname;
        const apiDomain = new URL(apiUrl).hostname;

        if (baseDomain !== apiDomain) {
          this.validations.push(`ℹ️  Different domains detected: ${baseDomain} vs ${apiDomain}`);
        }
      } catch (error) {
        // URLs already validated in validateUrls()
      }
    }

    // Check browser compatibility
    const browser = process.env.BROWSER || 'chromium';
    const supportedBrowsers = ['chromium', 'firefox', 'webkit'];

    if (!supportedBrowsers.includes(browser.toLowerCase())) {
      this.warnings.push(`BROWSER ${browser} may not be supported by Playwright`);
    }
  }

  printReport(results) {
    console.log('\n📊 Environment Validation Report');
    console.log('=' .repeat(40));

    if (results.loadedFile) {
      console.log(`📁 Loaded config: ${results.loadedFile}`);
    }

    if (results.validations.length > 0) {
      console.log('\n✅ Validations Passed:');
      results.validations.forEach(validation => console.log(`   ${validation}`));
    }

    if (results.warnings.length > 0) {
      console.log('\n⚠️  Warnings:');
      results.warnings.forEach(warning => console.log(`   ${warning}`));
    }

    if (results.issues.length > 0) {
      console.log('\n❌ Issues Found:');
      results.issues.forEach(issue => console.log(`   ${issue}`));
    }

    const status = results.valid ? 'PASSED' : 'FAILED';
    console.log(`\n🏆 Overall Status: ${status}`);

    // Save detailed report
    const reportPath = 'reports/env-validation.json';
    const dir = path.dirname(reportPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log(`📄 Detailed report saved to: ${reportPath}`);
  }

  static run() {
    const validator = new EnvironmentValidator();
    const results = validator.validate();
    validator.printReport(results);

    process.exit(results.valid ? 0 : 1);
  }

  detectUserFixtures() {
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
      this.warnings.push(`Unable to verify test user fixtures: ${error.message}`);
      return false;
    }
  }
}

// Main execution
if (require.main === module) {
  EnvironmentValidator.run();
}

module.exports = EnvironmentValidator;
