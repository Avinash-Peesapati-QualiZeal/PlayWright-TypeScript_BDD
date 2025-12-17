# MCP Recording and Framework Integration Workflow# MCP Recording and Framework Integration Workflow

## 🎯 Overview## 🎯 Overview

This workflow documents how the team captures UI scenarios with Microsoft Playwright MCP, imports those steps into our Playwright + TypeScript + Cucumber framework, and reports results. Follow it exactly so selectors stay reliable, page objects remain consistent, and auditors can replay every run.This document outlines the standardized workflow for using Playwright MCP (Model Context Protocol) to record Salesforce UI interactions and integrate them into the Playwright BDD test framework. This process ensures reliable, maintainable test automation that follows project standards.

## 🧭 Scenario Intake Flow## 📋 Prerequisites

Every time a teammate shares a new UI scenario:- Playwright MCP server available via `npx @playwright/mcp@latest`

- Access to Salesforce org for recording

1. **Launch MCP immediately.** Start the Microsoft Playwright MCP server and reproduce the scenario step-by-step. Keep the session running until all interactions are captured and artefacts flush to disk.- Understanding of Page Object Model and BDD principles

2. **Export the raw session.** Store the generated snippets/timeline under `tests/mcp-output/{timestamp}-{scenario}.md` (or the file produced by `--save-session`). Reference that path in status updates and PRs.

3. **Promote selectors into page objects.** Create or update classes in `src/pages/`, wiring all interactions through `createUIActions()` helpers. Never call `page.*` directly in page objects.## 🚀 Workflow Steps

4. **Generate executable coverage.** Add a Playwright spec (or Cucumber steps) that exercises the new page methods. When no home exists yet, park the spec in `tests/mcp-output/{scenario}.spec.ts`.

5. **Centralize assertions.** Keep `expect()` calls inside `verify*` methods on the relevant page object (per `.clinerules/page-object-verifications.md`). Steps/specs call those methods only.### Phase 1: MCP Recording Session

6. **Report the trio.** In your final message or PR summary, list the MCP log, page object, and spec/step files touched, plus the verification command (for example `npx playwright test ...`).

#### Step 1.1: Start Recording Session

## ✅ Automation Rules for Copilot Agent```bash

# Launch the Microsoft Playwright MCP server (headed Chromium by default)

- **Record before coding.** Launch the MCP session with the commands in Phase 1 and keep it active while reproducing the flow.npx @playwright/mcp@latest \

- **No fabricated selectors.** Every locator/action must originate from the MCP artefact. Re-record when something is missing. --browser=chromium \

- **Block on missing recordings.** Stop and escalate if MCP cannot capture the flow; do not proceed with handwritten selectors. --caps=testing \

- **Refactor, then wire.** Import snippets, move them into page objects/steps, and keep comments referencing the session when helpful. --output-dir=./tests/mcp-output \

- **Archive everything.** Always mention the raw MCP session path so reviews and audits remain traceable. --viewport-size=1280x720 \

  --timeout-action=10000

## 📋 Prerequisites```

- `npx @playwright/mcp@latest` available (Playwright browsers installed).#### Step 1.2: Configure Session Options

- Access to the application under test (Salesforce or other target).

- Familiarity with POM conventions, Cucumber step patterns, and `createUIActions()`.- Add `--headless` if you do not need to see the browser UI.

- `.vscode/mcp.json` configured for the Microsoft MCP server profile.- Provide `--storage-state=./path/to/state.json` when you must reuse an authenticated session.

- Use `--save-trace`, `--save-video=1280x720`, or `--save-session` to capture artefacts in the `./tests/mcp-output` folder.

## 🚀 Workflow Steps- For complex setups create an `mcp-config.json` and run `npx @playwright/mcp@latest --config=./mcp-config.json`.

### Phase 1: MCP Recording Session#### Step 1.3: Record Salesforce Interactions

#### Step 1.1: Start Recording SessionUse the MCP tools (for example `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_generate_locator`) to execute every action. Each tool invocation returns the exact Playwright code that ran plus the current accessibility tree—copy those snippets into your integration work later.

```bash1. **Login to Salesforce**

# Launch the Microsoft Playwright MCP server (headed Chromium by default)   - Invoke `browser_navigate` with the login URL

npx @playwright/mcp@latest \   - Use `browser_type` for credentials and `browser_click` for the sign-in button

  --browser=chromium \   - Capture a `browser_snapshot` after successful authentication

  --caps=testing \

  --output-dir=./tests/mcp-output \2. **Navigate to Target Area**

  --viewport-size=1280x720 \   - Call `browser_click`/`browser_select_option` to switch apps (Marketing CRM Classic)

  --timeout-action=10000   - Use `browser_wait_for` where necessary to handle asynchronous UI changes

```

3. **Perform Business Actions**

> Keep this terminal open until you finish the scenario. The server streams accessibility snapshots and generated Playwright snippets for every interaction. - Create, edit, or verify records via the appropriate tools (`browser_fill_form`, `browser_click`, `browser_generate_locator`)

- Record snapshots or locator generations whenever you need reusable selectors

#### Step 1.2: Configure Session Options

#### Step 1.4: End Recording Session

- Add `--headless` to run without a visible browser.

- Provide `--storage-state=./path/to/state.json` to reuse authenticated sessions.- Stop the server with `Ctrl + C` once all steps are complete.

- Use `--save-trace`, `--save-video=1280x720`, or `--save-session` for richer artefacts (stored in `tests/mcp-output`).- Note the timestamped artefacts under `./tests/mcp-output` (session log, traces, videos) and reference the directory in your final response for auditability.

- Supply `--config=./mcp-config.json` for advanced capabilities.

### Phase 2: Framework Integration

#### Step 1.3: Record Interactions

#### Step 2.1: Analyze Generated Code

Drive the workflow with MCP tools such as `browser_navigate`, `browser_click`, `browser_type`, `browser_snapshot`, and `browser_generate_locator`. Each response includes:

Each tool response contains a `### Ran Playwright code` block. Use those snippets (and any locator suggestions from `browser_generate_locator`) as the single source of truth when building page objects and step definitions. Preserve the MCP comments so reviewers can trace the origin of every selector.

- A `### Ran Playwright code` snippet describing the executed step.

- Accessibility tree data to validate locator choices.#### Step 2.2: Choose Integration Pattern

#### Step 1.4: End Recording Session##### Pattern A: Page Object Methods (Recommended)

````typescript

- Wait for artefacts to appear in `tests/mcp-output`, then stop the MCP server with `Ctrl+C` (graceful exit ensures `--save-session` files are flushed).// In src/pages/LeadPage.ts

- Note the generated filenames for reporting.import { createUIActions } from '../utils/uiActions';

export class LeadPage {

### Phase 2: Framework Integration  async createNewLead(leadData: any): Promise<void> {

    private ui: ReturnType<typeof createUIActions>;

#### Step 2.1: Analyze the Output    // MCP-recorded navigation

    await this.ui.goto(config.url + '/somelink');

Use the recorded snippets as the single source of truth for selectors, navigation, and waits. Preserve MCP context comments where they add traceability.

    // MCP-recorded actions

#### Step 2.2: Build Page Object Methods    await this.ui.click(selectors.newButton);

    await this.ui.fill(selectors.firstName, leadData.firstName);

```typescript    await this.ui.fill(selectors.lastName, leadData.lastName);

// Example scaffold in src/pages/SamplePage.ts    await this.ui.fill(selectors.company, leadData.company);

import { Page } from '@playwright/test';    await this.ui.selectOption(selectors.leadSource, leadData.leadSource);

import { createUIActions, UIActionOptions } from '@/utils/uiActions';

    // Framework verification

export class SamplePage {    await this.verifyLeadCreated(leadData);

  private page: Page;  }

  private ui: ReturnType<typeof createUIActions>;

  private readonly selectors = {  async verifyLeadCreated(leadData: any): Promise<void> {

    exampleButton: 'role=button[name="Example"]', // MCP recorded    // Centralized verification logic

  } as const;    const leadVisible = await this.ui.isObjectVisible(`text=${leadData.firstName} ${leadData.lastName}`);

    expect(leadVisible).toBe(true);

  constructor(page: Page, options: UIActionOptions = {}) {  }

    this.page = page;}

    this.ui = createUIActions(page, options);```

  }

#### Step 2.3: Handle Dynamic Data

  async performAction(): Promise<void> {

    await this.ui.click(this.selectors.exampleButton);Replace hardcoded values with test data:

  }```typescript

// ❌ Hardcoded (from MCP)

  async verifyOutcome(): Promise<void> {await page.fill('[name="firstName"]', 'John');

    // expect() calls live here

  }// ✅ Dynamic (framework integration)

}await this.ui.fill(selectors.firstName, leadData.firstName);

````

#### Step 2.3: Handle Data and Errors#### Step 2.4: Add Error Handling

````typescript

- Replace literal values from MCP with data fetched via `testDataManager` or `this.context`.async createNewLead(leadData: any): Promise<void> {

- Wrap critical flows in `try/catch`, capture screenshots via `this.ui.takeScreenshot(...)`, and throw descriptive errors.  try {

    // MCP-recorded actions

### Phase 3: Testing and Validation    await this.page.click('[title="New"]');

    await this.page.fill('[name="lastName"]', leadData.lastName);

#### Step 3.1: Wire Specs or Steps    await this.page.click('[name="SaveEdit"]');



- Temporary specs reside in `tests/mcp-output/*.spec.ts` until migrated.    // Verify success

- Step definitions live in `tests/steps/`, using `async function (this: CustomWorld)` and reusing page objects.    await this.verifyLeadCreated(leadData);

- Call action and verification methods instead of embedding raw selectors.  } catch (error) {

    await this.takeScreenshot('lead-creation-failure');

#### Step 3.2: Execute Tests    throw new Error(`Lead creation failed: ${error.message}`);

  }

```bash}

npx playwright test tests/mcp-output/{scenario}.spec.ts```

````

### Phase 3: Testing and Validation

Add tags or broader suites as needed (`npm run test:ui -- --tags "@ui"`).

#### Step 3.1: Run Integrated Tests

#### Step 3.3: Validate Results```bash

# Run specific feature

- Tests pass using MCP-recorded selectors.npm run test:features -- --tags "@ui and @leads"

- Assertions remain centralized in verify methods.

- Screenshots/traces are available for triage.# Run with specific browser

- All referenced artefacts exist in `tests/mcp-output`.npm run test:features -- --browser chromium

````

## 🔧 Best Practices

#### Step 3.2: Validate Integration

### Recording- ✅ Test passes with MCP-recorded selectors

- ✅ No hardcoded values in step definitions

- Capture full business flows whenever possible.- ✅ Verification logic centralized in page objects

- Prefer role-/label-based selectors suggested by MCP.- ✅ Test data loaded from external files

- Let MCP manage timing—avoid manual `waitForTimeout` calls.- ✅ Screenshots captured on failures



### Integration#### Step 3.3: Update Feature Files

Ensure Gherkin scenarios match the integrated functionality:

- Keep page objects concise and business-focused.```gherkin

- Reference selectors through the `selectors` map to avoid string drift.@ui @leads @smoke

- Add comments noting the MCP origin for complex locators.Scenario: Complete lead lifecycle

  Given I have loaded test data for "SF_LEAD_01"

### Maintenance  When I create a new lead with complete details

  Then the lead should appear in the leads list

- Re-record when UI changes break selectors.```

- Review MCP artefacts during code review checkpoints.

- Update this document as tooling evolves.### Phase 4: Troubleshooting



## 🐛 Troubleshooting#### Common MCP Issues

```bash

| Issue | Suggested Fix |# Browser not launching

| --- | --- |# Check if Playwright browsers are installed

| MCP session fails to start | Run `npx playwright install chromium`, then retry. |npx playwright install chromium

| `--save-session` produced no file | Ensure you exited with `Ctrl+C` and that `tests/mcp-output` exists. |```

| Selector breaks post-integration | Re-run MCP to capture a new locator and update the page object. |

| Scenario requires prior login | Launch MCP with `--storage-state` or include login steps in the recording. |#### Common Integration Issues

```typescript

## 📁 File Map// Selector not found

// Solution: Update selector or re-record

```await this.page.waitForSelector('[name="firstName"]', { timeout: 10000 });

.clinerules/workflows/mcp-workflow.md   # This guide

src/pages/                              # Page objects consuming MCP selectors// Timing issues

tests/mcp-output/                       # Raw sessions + generated specs// Solution: Add explicit waits

```await this.page.waitForLoadState('networkidle');



## 📞 Support// Dynamic content

// Solution: Use more robust selectors

1. Review this workflow.await this.page.click('[data-id^="lead-"]');

2. Study existing MCP-integrated page objects in `src/pages/`.```

3. Open a project issue if MCP tooling or environment access blocks you.

## 📁 File Organization

---

````

**Remember:** MCP recordings are the source of truth; the framework keeps them maintainable, testable, and discoverable..clinerules/

├── workflows/
│ └── mcp-workflow.md # This workflow guide
├── page-object-verifications.md # Verification standards
└── project-guidelines.md # General framework rules

src/pages/
├── LeadPage.ts # Integrated MCP actions
├── LoginPage.ts # Login functionality
└── ConversionPage.ts # Lead conversion logic

tests/
├── features/ui/
│ └── salesforce-lead-management.feature
├── steps/ui/
│ └── lead-management-steps.ts
└── salesforce-\*.spec.ts # MCP-generated files

````

## 🔧 Best Practices

### Recording Best Practices
- **Record in target environment** - Use same Salesforce org as production
- **Include wait states** - Let MCP capture natural timing
- **Record complete workflows** - Don't break recordings into tiny pieces
- **Use descriptive names** - Clear session and test names

### Integration Best Practices
- **Follow Page Object Model** - Keep UI logic in page objects
- **Centralize verifications** - Per `.github\instructions\page-object-verifications.instructions.md`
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

### Salesforce-Specific Issues
- **App switching fails** - Check app launcher selectors
- **Lightning Experience changes** - Re-record when UI updates
- **Permission issues** - Ensure test user has required permissions
- **Network timeouts** - Increase timeout values for slow orgs

## 📊 Examples

### Complete Lead Creation Workflow
```typescript
// Page Object Method
async createCompleteLead(leadData: any): Promise<void> {
  private ui: ReturnType<typeof createUIActions>;
  // Navigation (MCP-recorded)
  await this.ui.goto(config.url + '/lead');

  // Form filling (MCP-recorded)
  await this.ui.click(selectors.newButton);
  await this.ui.fill(selectors.firstName, leadData.firstName);
  await this.ui.fill(selectors.lastName, leadData.lastName);
  await this.ui.fill(selectors.company, leadData.company);
  await this.ui.selectOption(selectors.leadSource, leadData.leadSource);

  // Save (MCP-recorded)
  await this.page.click(selectors.saveOrEditButton);

  // Verification (Framework standard)
  await this.verifyLeadCreated(leadData);
}
````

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

## 📞 Support

For questions about this workflow:

1. Check this document first
2. Review existing implementations in `src/pages/`
3. Create issue in project repository

---

**Remember**: MCP recording captures reliable selectors, but framework integration ensures maintainable, scalable test automation that follows project standards.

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
.clinerules/
├── workflows/
│   └── mcp-workflow.md          # This workflow guide
├── page-object-verifications.md # Verification standards
└── project-guidelines.md       # General framework rules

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
# Session not starting
npx @executeautomation/playwright-mcp-server start-codegen-session --verbose

# Browser not launching
# Check if Playwright browsers are installed
npx playwright install chromium
```

### Common Integration Issues

```typescript
// Selector not found
// Solution: Update selector or re-record
await this.page.waitForSelector('[name="firstName"]', { timeout: 10000 });

// Timing issues
// Solution: Add explicit waits
await this.page.waitForLoadState('networkidle');

// Dynamic content
// Solution: Use more robust selectors
await this.page.click('[data-id^="lead-"]');
```

### Salesforce-Specific Issues

- **App switching fails** - Check app launcher selectors
- **Lightning Experience changes** - Re-record when UI updates
- **Permission issues** - Ensure test user has required permissions
- **Network timeouts** - Increase timeout values for slow orgs

## 📊 Examples

### Complete Lead Creation Workflow

```typescript
// Page Object Method
async createCompleteLead(leadData: any): Promise<void> {
  private ui: ReturnType<typeof createUIActions>;
  // Navigation (MCP-recorded)
  await this.ui.goto(config.url + '/lead');

  // Form filling (MCP-recorded)
  await this.ui.click(selectors.newButton);
  await this.ui.fill(selectors.firstName, leadData.firstName);
  await this.ui.fill(selectors.lastName, leadData.lastName);
  await this.ui.fill(selectors.company, leadData.company);
  await this.ui.selectOption(selectors.leadSource, leadData.leadSource);

  // Save (MCP-recorded)
  await this.page.click(selectors.saveOrEditButton);

  // Verification (Framework standard)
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

## 📞 Support

For questions about this workflow:

1. Check this document first
2. Review existing implementations in `src/pages/`
3. Create issue in project repository

---

**Remember**: MCP recording captures reliable selectors, but framework integration ensures maintainable, scalable test automation that follows project standards.
