---
applyTo: '**'
---
# MCP Recording and Framework Integration Workflow

## 🎯 Overview

This document outlines the standardized workflow for using Playwright MCP (Model Context Protocol) to record Salesforce UI interactions and integrate them into the Playwright BDD test framework. This process ensures reliable, maintainable test automation that follows project standards.

## 🧭 Scenario Intake Flow

Whenever the user provides a new UI scenario, follow this end-to-end flow without deviation:

1. **Launch an MCP session immediately.** Reproduce the scenario step by step with MCP tools, keeping the server alive until every interaction is captured and artifacts are flushed.
2. **Export the raw session.** Save the generated snippets and timeline to `tests/mcp-output/{timestamp}-{scenario}.md` so reviewers can audit the run. Mention the file path in the final response.
3. **Promote selectors into the framework.** Create or update page objects under `src/pages/`, sourcing every locator and action from the MCP transcript and wiring them through `createUIActions()` helpers (no raw `page.*` calls).
4. **Generate executable coverage.** Add the corresponding Playwright spec (or Cucumber steps) that orchestrates the new page methods, naming the spec `tests/mcp-output/{scenario}.spec.ts` when no feature file exists yet.
5. **Centralize verifications.** Place all `expect()` assertions inside page-level `verify*` methods (see Page Object Verifications rule) and call them from tests/steps.
6. **Report the trio.** In the final message list the MCP log, page object, and spec/step files that were produced or touched, along with any next-step commands (for example `npx playwright test ...`).

This flow applies to every user-supplied scenario, regardless of complexity or application domain.

## ✅ Automation Rules for Copilot Agent

- **Always run an MCP recording session _before_ writing or updating framework code.** Launch the session with the commands outlined in Phase 1 (MCP Recording Session) using the terminal tool and keep it active while reproducing the scenario in the browser.
- **Do not fabricate selectors or steps.** All selectors and action sequences must originate from the MCP-generated artefact (for example files under `./tests/mcp-output/`). If the recording did not capture something, re-record instead of guessing.
- **Block on missing recordings.** If the environment prevents launching the MCP server or no generated file is produced, stop the automation workflow and report the issue to the user instead of generating code.
- **Import, refactor, then wire.** Use the MCP output as the single source of truth, refactor it into page objects and step definitions, and keep comments referencing the original recording for traceability.
- **Archive every session.** Attach the raw MCP output path in the final response so the team can replay or audit the recording.

## 📋 Prerequisites

- Playwright MCP server installed: `npx @playwright/mcp@latest`
- Access to Salesforce org for recording
- Understanding of Page Object Model and BDD principles
- Use `.vscode/mcp.json` servers (Playwright + Microsoft)

## 🚀 Workflow Steps

### Phase 1: MCP Recording Session

#### Step 1.1: Start Recording Session

```bash
# Launch the Microsoft Playwright MCP server (headed Chromium by default)
npx @playwright/mcp@latest \
  --browser=chromium \
  --caps=tracing \
  --save-trace \
  --output-dir=./tests/mcp-output \
  --viewport-size=1280x720 \
  --timeout-action=10000
```

> ℹ️ Keep this terminal window open while you work through the scenario. The server continuously streams accessibility snapshots and generated Playwright code for every interaction. You can also rely on the preconfigured `.vscode/mcp.json` entry to start the same command from supported editors. Add `--caps=testing` if you need the verification helpers exposed by the testing capability.

#### Step 1.2: Configure Session Options

- Add `--headless` if you do not need to see the browser UI.
- Provide `--storage-state=./path/to/state.json` when you must reuse an authenticated session.
- Tracing is enabled by default via `--save-trace`; add `--save-video=1280x720` or `--save-session` when you also need videos or session replays saved alongside the trace artefacts in `./tests/mcp-output`.
- For complex setups create an `mcp-config.json` and run `npx @playwright/mcp@latest --config=./mcp-config.json`.

#### Step 1.3: Record Salesforce Interactions

Use the MCP tools (for example `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_generate_locator`) to execute every action. Each tool invocation returns the exact Playwright code that ran plus the current accessibility tree—copy those snippets into your integration work later.

1. **Login to Salesforce**
  - Invoke `browser_navigate` with the login URL
  - Use `browser_type` for credentials and `browser_click` for the sign-in button
  - Capture a `browser_snapshot` after successful authentication

2. **Navigate to Target Area**
  - Call `browser_click`/`browser_select_option` to switch apps (Marketing CRM Classic)
  - Use `browser_wait_for` where necessary to handle asynchronous UI changes

3. **Perform Business Actions**
  - Create, edit, or verify records via the appropriate tools (`browser_fill_form`, `browser_click`, `browser_generate_locator`)
  - Record snapshots or locator generations whenever you need reusable selectors

#### Step 1.4: End Recording Session

- Stop the server with `Ctrl + C` once all steps are complete.
- Note the timestamped artefacts under `./tests/mcp-output` (session log, Playwright trace `.zip`, optional videos) and reference the directory in your final response for auditability.

### Phase 2: Framework Integration

#### Step 2.1: Analyze Generated Code

Each tool response contains a `### Ran Playwright code` block. Use those snippets (and any locator suggestions from `browser_generate_locator`) as the single source of truth when building page objects and step definitions. Preserve the MCP comments so reviewers can trace the origin of every selector.

#### Step 2.2: Choose Integration Pattern

##### Pattern A: Page Object Methods (Recommended)

```typescript
// In src/pages/LeadPage.ts
import { createUIActions } from '../utils/uiActions';
export class LeadPage {
  private ui: ReturnType<typeof createUIActions>;
  
  async createNewLead(leadData: any): Promise<void> {
    // MCP-recorded navigation (use this.ui, not this.page)
    await this.ui.goto(config.url + '/somelink');

    // MCP-recorded actions (use this.ui for all interactions)
    await this.ui.click(selectors.newButton);
    await this.ui.fill(selectors.firstName, leadData.firstName);
    await this.ui.fill(selectors.lastName, leadData.lastName);
    await this.ui.fill(selectors.company, leadData.company);
    await this.ui.selectOption(selectors.leadSource, leadData.leadSource);

    // Framework verification (centralized in page object)
    await this.verifyLeadCreated(leadData);
  }

  async verifyLeadCreated(leadData: any): Promise<void> {
    // Centralized verification logic (use expect with this.ui.getByRole for web-first assertions)
    await expect(this.ui.getByText(`${leadData.firstName} ${leadData.lastName}`)).toBeVisible();
  }
}
```

#### Step 2.3: Handle Dynamic Data

Replace hardcoded values with test data:

```typescript
// ❌ Hardcoded (from MCP)
await page.fill('[name="firstName"]', 'John');

// ✅ Dynamic (framework integration - use this.ui, never this.page)
await this.ui.fill(selectors.firstName, leadData.firstName);

// ❌ Wrong - using this.page directly
await this.page.fill('[name="firstName"]', leadData.firstName);

// ✅ Correct - using this.ui for role-based selectors
await this.ui.getByRole('textbox', { name: 'First Name' }).fill(leadData.firstName);
```

#### Step 2.4: Add Error Handling

```typescript
async createNewLead(leadData: any): Promise<void> {
  try {
    // MCP-recorded actions (use this.ui, never this.page directly)
    await this.ui.click('[title="New"]');
    await this.ui.fill('[name="lastName"]', leadData.lastName);
    await this.ui.click('[name="SaveEdit"]');

    // Verify success (centralized verification method)
    await this.verifyLeadCreated(leadData);
  } catch (error) {
    await this.ui.takeScreenshot('lead-creation-failure');
    throw new Error(`Lead creation failed: ${error.message}`);
  }
}
```

### Phase 3: Testing and Validation

#### Step 3.1: Run Integrated Tests

```bash
# Run specific feature
npm run test:features -- --tags "@ui and @leads"

# Run with specific browser
npm run test:features -- --browser chromium
```

#### Step 3.2: Validate Integration

- ✅ Test passes with MCP-recorded selectors
- ✅ No hardcoded values in step definitions
- ✅ Verification logic centralized in page objects
- ✅ Test data loaded from external files
- ✅ Screenshots captured on failures

#### Step 3.3: Update Feature Files

Ensure Gherkin scenarios match the integrated functionality:

```gherkin
@ui @leads @smoke
Scenario: Complete lead lifecycle
  Given I have loaded test data for "SF_LEAD_01"
  When I create a new lead with complete details
  Then the lead should appear in the leads list
```

#### Step 3.4: If errors persists, the playwright MCP server's browser has to be used for debugging and fixing the code

## 📁 File Organization

```
src/pages/
├── LeadPage.ts                 # Integrated MCP actions
├── LoginPage.ts                # Login functionality
└── ConversionPage.ts           # Lead conversion logic

tests/
├── features/ui/
│   └── salesforce-lead-management.feature
├── steps/ui/
│   └── lead-management-steps.ts
└── salesforce-*.spec.ts        # MCP-generated files
```

## 🔧 Best Practices

### Recording Best Practices

- **Record in target environment** - Use same Salesforce org as production
- **Include wait states** - Let MCP capture natural timing
- **Record complete workflows** - Don't break recordings into tiny pieces
- **Use descriptive names** - Clear session and test names

### Integration Best Practices

- **Follow Page Object Model** - Keep UI logic in page objects
- **Centralize verifications** - Per .clinerules/page-object-verifications.md
- **Externalize test data** - Never hardcode values
- **Add robust error handling** - Screenshots and descriptive messages
- **Maintain selector reliability** - Prefer data attributes over CSS classes

### Code Quality Standards

- **TypeScript typing** - Full type safety
- **Async/await consistency** - No mixing with promises
- **Descriptive method names** - `createQualifiedLead()` not `createLead()`
- **Single responsibility** - One method, one action
- **Documentation** - JSDoc comments for all public methods

## 🐛 Troubleshooting

### Common MCP Issues

```bash

# Browser not launching
# Check if Playwright browsers are installed
npx playwright install chromium
```

### Common Integration Issues

```typescript
// Selector not found
// ❌ Wrong - using this.page directly
await this.page.waitForSelector('[name="firstName"]', { timeout: 10000 });

// ✅ Correct - using this.ui
await this.ui.waitForVisible('[name="firstName"]', 10000);

// Timing issues
// ❌ Wrong - using this.page directly
await this.page.waitForLoadState('networkidle');

// ✅ Correct - using this.ui
await this.ui.waitForPageLoad();

// Dynamic content
// ❌ Wrong - using this.page directly
await this.page.click('[data-id^="lead-"]');

// ✅ Correct - using this.ui with role-based selector
await this.ui.getByRole('button', { name: /lead/i }).click();
```

### Salesforce-Specific Issues

- **App switching fails** - Check app launcher selectors
- **Launch App** - should select the app from app section not from items
- **Lightning Experience changes** - Re-record when UI updates
- **Permission issues** - Ensure test user has required permissions
- **Network timeouts** - Increase timeout values for slow orgs

## 📊 Examples

### Complete Lead Creation Workflow

```typescript
// Page Object Method
async createCompleteLead(leadData: any): Promise<void> {
  // Navigation (MCP-recorded, use this.ui not this.page)
  await this.ui.goto(config.url + '/lead');

  // Form filling (MCP-recorded, use this.ui for all actions)
  await this.ui.click(selectors.newButton);
  await this.ui.fill(selectors.firstName, leadData.firstName);
  await this.ui.fill(selectors.lastName, leadData.lastName);
  await this.ui.fill(selectors.company, leadData.company);
  await this.ui.selectOption(selectors.leadSource, leadData.leadSource);

  // Save (MCP-recorded, use this.ui not this.page)
  await this.ui.click(selectors.saveOrEditButton);

  // Verification (Framework standard - centralized verification method)
  await this.verifyLeadCreated(leadData);
}
```

### Step Definition Integration

```typescript
When('I create a new lead with complete details', async function (this: CustomWorld) {
  const leadPage = new LeadPage(this.page);
  const leadData = this.currentTestData;

  await leadPage.createCompleteLead(leadData);

  console.log(`✅ Created lead: ${leadData.firstName} ${leadData.lastName}`);
});
```

## 🔄 Continuous Improvement

### Regular Maintenance

- **Re-record annually** - Salesforce UI updates frequently
- **Update selectors** - When Salesforce changes element attributes
- **Review test coverage** - Ensure all critical paths are automated
- **Performance monitoring** - Track test execution times

### Team Collaboration

- **Document changes** - Update this guide when processes change
- **Code reviews** - Ensure MCP integrations follow standards
- **Knowledge sharing** - Train team on MCP recording workflow
- **Standardization** - Use consistent naming and structure


**Remember**: MCP recording captures reliable selectors, but framework integration ensures maintainable, scalable test automation that follows project standards.
