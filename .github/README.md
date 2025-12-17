# GitHub Copilot Configuration

Welcome to the GitHub Copilot setup for the Playwright-TypeScript-BDD Framework.

---

## � Files in This Folder

1. **[copilot-instructions.md](copilot-instructions.md)** - Complete framework patterns and Copilot rules (auto-loads)
2. **[copilot-quick-reference.md](copilot-quick-reference.md)** - Quick reference cheat sheet for daily use
3. **README.md** - This file

---

## � Quick Start

### 1. Verify Copilot is Active

- Look for GitHub Copilot icon in VS Code (bottom-right)
- Should show active status

### 2. Reload VS Code

```
Ctrl+Shift+P (Windows) / Cmd+Shift+P (Mac)
Type: "Reload Window"
```

### 3. Test It

Open a file and type a comment:

```typescript
// Generate a page object for the settings page with navigation and save methods
```

Press Enter - Copilot should suggest a complete POM following framework patterns.

---

## 📖 Documentation

### [copilot-instructions.md](copilot-instructions.md)

**Complete framework instructions** - GitHub Copilot automatically loads this file.

**Contains:**

- Framework architecture and patterns
- Page Object Model (POM) structure
- Step definition patterns
- API client guidelines
- MCP test generation workflow (always-on)
- TypeScript and coding standards
- Testing patterns and best practices

**When to read:** Understanding framework conventions and patterns in depth.

### [copilot-quick-reference.md](copilot-quick-reference.md)

**Quick reference cheat sheet** - For daily development use.

**Contains:**

- Code templates (Feature, Steps, Page Objects)
- Quick DO's and DON'Ts
- Common assertions and locators
- Quick fixes for common issues
- Pre/post-generation checklists

**When to use:** Daily development, quick lookups, reminders.

---

## 🎯 Key Features

### ✅ Always-On MCP Test Generator

- **Workflow**: Execute with MCP → Record selectors → Generate code → Test → Pass
- **Ensures**: Tests are based on real browser interactions
- **Enforces**: Framework patterns automatically

### ✅ Framework Pattern Compliance

- **createUIActions()**: All interactions use framework utilities
- **Role-based locators**: `getByRole`, `getByLabel` preferred
- **Web-first assertions**: `toBeVisible`, `toHaveText`, etc.
- **TypeScript strict**: Proper typing throughout
- **No hardcoded timeouts**: Framework wait utilities

---

## 🎓 The Golden Rule

> **Execute with MCP first, generate code second.**
> Let the browser tell you what the test should look like.

---

## ⚡ Common Workflows

### Generate a New Test

1. Describe the scenario to Copilot
2. Copilot executes steps with MCP browser tools
3. Selectors recorded during execution
4. Code generated: Feature file + Step definitions + Page object
5. Framework patterns automatically applied
6. Test executed and iterated until passing

### Create a Page Object

1. Open reference file (e.g., `LoginPage.ts`)
2. Create new page file
3. Add comment: `// Create page object for [page name] following framework pattern`
4. Copilot suggests complete POM with createUIActions

### Write Step Definitions

1. Create/open feature file with scenarios
2. Create corresponding steps file
3. Copilot suggests step definitions matching feature steps
4. Uses `CustomWorld` context automatically

---

## 📋 Quality Checklist

When Copilot generates code, verify:

- [ ] **Feature file** has appropriate tags (`@ui`, `@smoke`)
- [ ] **Step definitions** use `async function (this: CustomWorld)`
- [ ] **Page objects** use `createUIActions()` not `page.locator()`
- [ ] **Selectors** are role-based with MCP comments
- [ ] **Assertions** are web-first (`toBeVisible`, `toHaveText`)
- [ ] **No hardcoded timeouts** - uses framework utilities
- [ ] **Proper imports** - uses `@/` path aliases
- [ ] **TypeScript types** are correct

---

## 🚀 Commands

```bash
# Run tests
npm run test:feature      # Single feature
npm run test:ui           # All UI tests
npm run test:smoke        # Smoke tests only
npm run test:debug        # Debug mode

# Utilities
npm run health:check      # System validation
npm run env:validate      # Environment check
npm run generate-report   # Generate HTML reports
```

---

## 🐛 Troubleshooting

### Copilot Not Suggesting?

1. Check Copilot icon (bottom-right) - ensure active
2. Reload VS Code window (`Ctrl+Shift+P` → "Reload Window")
3. Verify you're signed into GitHub
4. Check `.vscode/settings.json` has Copilot enabled

### Suggestions Don't Follow Patterns?

1. Open reference files (e.g., `LoginPage.ts`, `login-steps.ts`)
2. Add more context in comments
3. Explicitly mention: "Follow framework pattern from [file name]"
4. Check [copilot-instructions.md](copilot-instructions.md) is saved

### Generated Code Uses `page.locator()`?

1. Ask Copilot: "Refactor to use createUIActions"
2. Reference existing page objects as examples
3. Open `uiActions.ts` for context

---

## 💡 Pro Tips

1. **Keep reference files open** - Copilot learns from open tabs
2. **Be specific** - "Generate login test using MCP execution"
3. **Review suggestions** - Always verify against checklist
4. **Use quick reference** - Bookmark [copilot-quick-reference.md](copilot-quick-reference.md)
5. **Update patterns** - Contribute improvements to [copilot-instructions.md](copilot-instructions.md)

---

## 📚 Additional Resources

- **Playwright Docs**: https://playwright.dev/
- **Best Practices**: https://playwright.dev/docs/best-practices
- **Locators Guide**: https://playwright.dev/docs/locators
- **Assertions**: https://playwright.dev/docs/test-assertions
- **Playwright MCP Test Generator README**: ../docs/context/playwright-mcp-test-generator.md

---

## 🤝 Contributing

When adding new patterns:

1. Update [copilot-instructions.md](copilot-instructions.md)
2. Add examples and rationale
3. Update [copilot-quick-reference.md](copilot-quick-reference.md) if needed
4. Reload VS Code to apply changes
5. Test with Copilot
6. Commit changes for team

---

**You're ready to generate high-quality tests with GitHub Copilot!** 🎉

_For detailed patterns and standards, see [copilot-instructions.md](copilot-instructions.md)_
_For quick lookups, see [copilot-quick-reference.md](copilot-quick-reference.md)_

---

## 🎯 Find What You Need

### I want to...

#### Get Started

→ **[COPILOT-SETUP.md](COPILOT-SETUP.md)** - Quick start guide

#### Understand the Complete Setup

→ **[SETUP-SUMMARY.md](SETUP-SUMMARY.md)** - Full overview

#### Learn MCP Test Generation

→ **[mcp-test-generator-instructions.md](mcp-test-generator-instructions.md)** - Detailed workflow

#### See Code Examples

→ **[MCP-QUICK-REFERENCE.md](MCP-QUICK-REFERENCE.md)** - Templates and examples

#### Understand Framework Patterns

→ **[copilot-instructions.md](copilot-instructions.md)** - Complete coding standards

#### Configure Advanced Settings

→ **[COPILOT-CONFIGURATION.md](COPILOT-CONFIGURATION.md)** - Advanced setup

#### Understand always_on Trigger

→ **[MCP-SETUP-COMPLETE.md](MCP-SETUP-COMPLETE.md)** - Trigger explanation

---

## 📖 Reading Paths

### For Developers (New to Project)

```
1. SETUP-SUMMARY.md          → What exists and why
2. COPILOT-SETUP.md          → Get it working
3. MCP-QUICK-REFERENCE.md    → Daily reference
4. copilot-instructions.md   → Deep dive when needed
```

### For Test Automation Engineers

```
1. COPILOT-SETUP.md                      → Setup
2. mcp-test-generator-instructions.md    → MCP workflow
3. MCP-QUICK-REFERENCE.md                → Templates
4. copilot-instructions.md               → Patterns
```

### For DevOps/Team Leads

```
1. SETUP-SUMMARY.md              → Overview
2. MCP-SETUP-COMPLETE.md         → Architecture
3. COPILOT-CONFIGURATION.md      → Advanced config
4. copilot-instructions.md       → Standards
```

---

## 🎓 Key Concepts

### What is GitHub Copilot?

AI pair programmer that suggests code as you type, integrated into VS Code.

### What is MCP?

Model Context Protocol - allows Copilot to execute browser interactions before generating test code.

### What is "always_on"?

A trigger configuration that makes instructions active in ALL contexts, not just specific files.

### What is createUIActions?

Framework utility that wraps Playwright actions for consistent, maintainable test code.

---

## 🗂️ File Relationships

```
copilot-instructions.md (Main Framework Instructions)
    ├── Imported by: Copilot (auto-loads)
    ├── Contains: MCP Test Generation section
    └── References: Framework patterns, POM structure

mcp-test-generator-instructions.md (MCP Workflow)
    ├── Trigger: always_on
    ├── Contains: Detailed MCP workflow
    └── Used by: Copilot when generating tests

COPILOT-SETUP.md (Quick Start)
    ├── Audience: New users
    ├── Contains: Setup steps, verification
    └── References: Other docs

MCP-QUICK-REFERENCE.md (Cheat Sheet)
    ├── Audience: Daily users
    ├── Contains: Templates, quick tips
    └── Format: Quick lookup

COPILOT-CONFIGURATION.md (Advanced Config)
    ├── Audience: Advanced users
    ├── Contains: Settings explanation
    └── References: Trigger vs always_on

MCP-SETUP-COMPLETE.md (Complete Explanation)
    ├── Audience: Deep understanding
    ├── Contains: Architecture, workflow
    └── References: All concepts

SETUP-SUMMARY.md (Overview)
    ├── Audience: Everyone
    ├── Contains: What was created, why
    └── References: All files
```

---

## 📋 Checklists

### New Developer Onboarding

- [ ] Read **SETUP-SUMMARY.md**
- [ ] Follow **COPILOT-SETUP.md**
- [ ] Verify Copilot is active
- [ ] Generate a simple test
- [ ] Review against **MCP-QUICK-REFERENCE.md**
- [ ] Bookmark **MCP-QUICK-REFERENCE.md**

### Creating New Test

- [ ] Use **MCP-QUICK-REFERENCE.md** for templates
- [ ] Follow MCP workflow (execute first!)
- [ ] Verify against quality checklist
- [ ] Run test: `npm run test:feature`
- [ ] Iterate until passing

### Updating Framework Patterns

- [ ] Update **copilot-instructions.md**
- [ ] Add examples and rationale
- [ ] Update **MCP-QUICK-REFERENCE.md** if needed
- [ ] Reload VS Code window
- [ ] Test with Copilot
- [ ] Commit changes

---

## 🔍 Quick Answers

### Where are Copilot instructions?

→ `.github/copilot-instructions.md` and `.github/mcp-test-generator-instructions.md`

### Where are workspace settings?

→ `.vscode/settings.json`

### How do I enable always-on?

→ Already enabled! Frontmatter in `mcp-test-generator-instructions.md`

### How do I test if it's working?

→ See "Verification Steps" in **COPILOT-SETUP.md**

### Where are code templates?

→ **MCP-QUICK-REFERENCE.md** and **mcp-test-generator-instructions.md**

### How do I customize?

→ Edit `.github/copilot-instructions.md` and reload VS Code

### Where is the workflow explained?

→ **mcp-test-generator-instructions.md** for detailed workflow
→ **MCP-SETUP-COMPLETE.md** for architecture

---

## 🎯 Common Tasks

| Task                     | File to Use                                                  |
| ------------------------ | ------------------------------------------------------------ |
| Generate login test      | Use MCP workflow from **mcp-test-generator-instructions.md** |
| Create page object       | Template in **MCP-QUICK-REFERENCE.md**                       |
| Write step definition    | Example in **MCP-QUICK-REFERENCE.md**                        |
| Configure new trigger    | Guide in **COPILOT-CONFIGURATION.md**                        |
| Troubleshoot Copilot     | See **COPILOT-SETUP.md** troubleshooting section             |
| Update framework pattern | Edit **copilot-instructions.md**                             |
| Quick syntax lookup      | **MCP-QUICK-REFERENCE.md**                                   |

---

## 📞 Support Flow

```
Issue?
  ↓
Check MCP-QUICK-REFERENCE.md (Common fixes)
  ↓
Still stuck?
  ↓
Review COPILOT-SETUP.md (Troubleshooting section)
  ↓
Still stuck?
  ↓
Read relevant detailed doc:
  • COPILOT-CONFIGURATION.md (Settings issues)
  • mcp-test-generator-instructions.md (Workflow issues)
  • copilot-instructions.md (Pattern issues)
  ↓
Still stuck?
  ↓
Check workspace settings: .vscode/settings.json
Reload VS Code window
Verify Copilot active status
```

---

## 🎉 Quick Wins

### Day 1

✅ Read **SETUP-SUMMARY.md**
✅ Setup using **COPILOT-SETUP.md**
✅ Generate first test

### Week 1

✅ Master **MCP-QUICK-REFERENCE.md**
✅ Understand MCP workflow
✅ Generate multiple tests

### Month 1

✅ Customize patterns in **copilot-instructions.md**
✅ Contribute improvements
✅ Help onboard new team members

---

## 📊 Documentation Stats

- **Total Files**: 7
- **Core Instructions**: 2 (auto-loaded by Copilot)
- **Setup Guides**: 3
- **Reference Materials**: 2
- **Total Pages**: ~100 pages of documentation

---

## 🚀 Getting Started in 3 Steps

1. **Read**: [SETUP-SUMMARY.md](SETUP-SUMMARY.md) (5 min)
2. **Setup**: [COPILOT-SETUP.md](COPILOT-SETUP.md) (10 min)
3. **Reference**: Bookmark [MCP-QUICK-REFERENCE.md](MCP-QUICK-REFERENCE.md)

**Then start generating tests!** 🎉

---

## 📝 Document Update Log

| Date       | Change            | Files Updated     |
| ---------- | ----------------- | ----------------- |
| 2025-10-17 | Initial MCP setup | All files created |

---

_Keep this index handy for quick navigation!_ 📌
