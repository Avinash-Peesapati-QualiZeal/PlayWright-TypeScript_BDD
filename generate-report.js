const report = require("multiple-cucumber-html-reporter");
const fs = require('fs');
const path = require('path');
const junit = require('junit-report-builder');

const SCREENSHOT_DIR = path.join(process.cwd(), 'reports', 'screenshots');
const EVIDENCE_DIR = path.join(process.cwd(), 'reports', 'evidence');

// Ensure reports directory exists
if (!fs.existsSync('reports')) {
  fs.mkdirSync('reports', { recursive: true });
}

function generateHTMLReport() {
  try {
    // Check if cucumber report exists
    if (!fs.existsSync('reports/cucumber-report.json')) {
      console.log('⚠️  No cucumber report found. Skipping HTML report generation.');
      return;
    }

    // Read the Cucumber JSON report
  const jsonData = JSON.parse(fs.readFileSync('reports/cucumber-report.json', 'utf8'));

  enhanceJsonWithEvidence(jsonData);

    // Create temp directory for individual JSON files if needed
    const tempDir = 'reports/temp-json';
    if (jsonData.length > 1) {
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      // Split the JSON array into individual files for better performance
      jsonData.forEach((feature, index) => {
        const filename = `feature-${index}-${feature.name.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
        fs.writeFileSync(path.join(tempDir, filename), JSON.stringify([feature], null, 2));
      });
    }

    const reportConfig = {
      jsonDir: jsonData.length > 1 ? tempDir : 'reports',
      reportPath: "reports/html-report/",
      reportName: "Playwright BDD Test Report",
      pageTitle: "Playwright BDD Test Report - " + new Date().toISOString().split('T')[0],
      displayDuration: true,
      displayReportTime: true,
      durationInMS: true,
      hideMetadata: false,
      customData: {
        title: 'Test Execution Summary',
        data: [
          {label: 'Environment', value: process.env.NODE_ENV || 'development'},
          {label: 'Execution Mode', value: process.env.CI ? 'CI/CD' : 'Local'},
          {label: 'Total Scenarios', value: getTotalScenarios(jsonData)},
          {label: 'Execution Start Time', value: new Date().toLocaleString()},
          {label: 'Execution End Time', value: new Date().toLocaleString()},
          {label: 'Generated', value: new Date().toISOString()}
        ]
      },
      customMetadata: process.env.CI === 'true',
      metadata: {
        'App Version': process.env.npm_package_version || '1.0.0',
        'Test Environment': process.env.ENV || 'default',
        'Browser': process.env.BROWSER || 'chromium',
        'Parallel Workers': process.env.PARALLEL_WORKERS || '4'
      }
    };

    report.generate(reportConfig);

    // Clean up temp directory
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }

    console.log('✅ HTML report generated successfully at: reports/html-report/index.html');
  } catch (error) {
    console.error('❌ HTML report generation failed:', error.message);
  }
}

function generateJunitReport() {
  try {
    if (!fs.existsSync('reports/junit-report.xml')) {
      console.log('⚠️  No JUnit XML report found for processing.');
      return;
    }

    // Additional processing can be added here for JUnit enhancements
    console.log('✅ JUnit report available at: reports/junit-report.xml');
  } catch (error) {
    console.error('❌ JUnit report processing failed:', error.message);
  }
}

function generateSummaryReport() {
  try {
    if (!fs.existsSync('reports/cucumber-report.json')) {
      console.log('⚠️  No cucumber report found for summary.');
      return;
    }

    const jsonData = JSON.parse(fs.readFileSync('reports/cucumber-report.json', 'utf8'));
    const summary = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      totalFeatures: jsonData.length,
      totalScenarios: getTotalScenarios(jsonData),
      totalSteps: getTotalSteps(jsonData),
      passed: getPassedCount(jsonData),
      failed: getFailedCount(jsonData),
      skipped: getSkippedCount(jsonData),
      duration: getTotalDuration(jsonData),
      successRate: calculateSuccessRate(jsonData)
    };

    fs.writeFileSync('reports/summary.json', JSON.stringify(summary, null, 2));
    console.log('✅ Summary report generated at: reports/summary.json');
    console.log(`📊 Success Rate: ${summary.successRate}%`);
    console.log(`⏱️  Total Duration: ${Math.round(summary.duration / 1000)}s`);
  } catch (error) {
    console.error('❌ Summary report generation failed:', error.message);
  }
}

function getTotalScenarios(features) {
  return features.reduce((total, feature) => {
    return total + (feature.elements ? feature.elements.length : 0);
  }, 0);
}

function getTotalSteps(features) {
  return features.reduce((total, feature) => {
    if (!feature.elements) {
      return total;
    }

    return total + feature.elements.reduce((scenarioTotal, scenario) => {
      return scenarioTotal + (scenario.steps ? scenario.steps.length : 0);
    }, 0);
  }, 0);
}

function getPassedCount(features) {
  return features.reduce((total, feature) => {
    if (!feature.elements) {
      return total;
    }

    return total + feature.elements.filter(scenario => getScenarioStatus(scenario) === 'passed').length;
  }, 0);
}

function getFailedCount(features) {
  return features.reduce((total, feature) => {
    if (!feature.elements) {
      return total;
    }

    return total + feature.elements.filter(scenario => getScenarioStatus(scenario) === 'failed').length;
  }, 0);
}

function getSkippedCount(features) {
  return features.reduce((total, feature) => {
    if (!feature.elements) {
      return total;
    }

    return total + feature.elements.filter(scenario => getScenarioStatus(scenario) === 'skipped').length;
  }, 0);
}

function getTotalDuration(features) {
  return features.reduce((total, feature) => {
    if (!feature.elements) {
      return total;
    }

    return total + feature.elements.reduce((scenarioTotal, scenario) => {
      return scenarioTotal + getScenarioDuration(scenario);
    }, 0);
  }, 0);
}

function calculateSuccessRate(features) {
  const totalScenarios = getTotalScenarios(features);
  const passedScenarios = getPassedCount(features);
  return totalScenarios > 0 ? Math.round((passedScenarios / totalScenarios) * 100) : 0;
}

function enhanceJsonWithEvidence(features) {
  const evidenceMap = loadEvidenceMap();

  if (!evidenceMap.size) {
    return;
  }

  features.forEach(feature => {
    if (!feature.elements) {
      return;
    }

    feature.elements.forEach(element => {
      const evidenceBundle = evidenceMap.get(element.name);

      if (!evidenceBundle || !Array.isArray(evidenceBundle.evidence) || !evidenceBundle.evidence.length) {
        return;
      }

      if (!Array.isArray(element.steps) || !element.steps.length) {
        element.steps = [];
      }

      const targetStep = element.steps[element.steps.length - 1] || createSyntheticEvidenceStep(element);

      if (!targetStep.attachments) {
        targetStep.attachments = [];
      }

      evidenceBundle.evidence.forEach(entry => {
        const absolutePath = resolveEvidencePath(entry.path);

        if (!absolutePath || !fs.existsSync(absolutePath)) {
          return;
        }

        try {
          const base64 = fs.readFileSync(absolutePath).toString('base64');
          targetStep.attachments.push({
            data: base64,
            media: { type: 'image/png' },
            name: entry.label || path.basename(absolutePath)
          });
        } catch (error) {
          console.log(`⚠️ Unable to embed evidence for ${element.name}: ${error instanceof Error ? error.message : String(error)}`);
        }
      });
    });
  });
}

function createSyntheticEvidenceStep(element) {
  const syntheticStep = {
    keyword: 'And ',
    name: 'Captured evidence',
    result: { status: getScenarioStatus(element), duration: 0 },
    hidden: false,
    attachments: []
  };

  element.steps.push(syntheticStep);
  return syntheticStep;
}

function loadEvidenceMap() {
  const map = new Map();

  if (!fs.existsSync(EVIDENCE_DIR)) {
    return map;
  }

  fs.readdirSync(EVIDENCE_DIR)
    .filter(file => file.endsWith('.json'))
    .forEach(file => {
      try {
        const payload = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, file), 'utf8'));

        if (payload?.scenario) {
          map.set(payload.scenario, payload);
        }
      } catch (error) {
        console.log(`⚠️ Unable to parse evidence file ${file}: ${error instanceof Error ? error.message : String(error)}`);
      }
    });

  return map;
}

function resolveEvidencePath(relativePath) {
  if (!relativePath) {
    return null;
  }

  const normalized = path.isAbsolute(relativePath)
    ? relativePath
    : path.join(process.cwd(), relativePath);

  if (fs.existsSync(normalized)) {
    return normalized;
  }

  const screenshotCandidate = path.join(SCREENSHOT_DIR, path.basename(relativePath));
  return fs.existsSync(screenshotCandidate) ? screenshotCandidate : null;
}

function getScenarioStatus(scenario) {
  if (!scenario || !Array.isArray(scenario.steps) || !scenario.steps.length) {
    return 'unknown';
  }

  if (scenario.steps.some(step => step.result?.status === 'failed')) {
    return 'failed';
  }

  if (scenario.steps.every(step => step.result?.status === 'passed')) {
    return 'passed';
  }

  if (scenario.steps.some(step => step.result?.status === 'skipped')) {
    return 'skipped';
  }

  return 'unknown';
}

function getScenarioDuration(scenario) {
  if (!scenario || !Array.isArray(scenario.steps)) {
    return 0;
  }

  return scenario.steps.reduce((acc, step) => {
    return acc + (step.result?.duration || 0);
  }, 0);
}

// Main execution
console.log('🚀 Starting report generation...');

// Generate all report formats
generateHTMLReport();
generateJunitReport();
generateSummaryReport();

console.log('🎉 All reports generated successfully!');
console.log('📁 Reports available in: reports/');
console.log('   - HTML Report: reports/html-report/index.html');
console.log('   - JSON Summary: reports/summary.json');
console.log('   - JUnit XML: reports/junit-report.xml');
