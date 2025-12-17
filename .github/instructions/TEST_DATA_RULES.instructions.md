---
applyTo: '**'
---

# Test Data Management Rules

## 🎯 Core Principle

**Test data should NEVER be hardcoded in Given/When/Then steps or feature files. All test data must be accessed through `testDataManager.ts` which reads from `test-data/testdata.json`. The TestCaseName is passed from feature files (Background/Scenario/Scenario Outline) and used to retrieve data via the testDataManager functions.**

## 📋 Rules

### ✅ Rule 1: TestCaseName-Driven Data Access

**TestCaseName must be passed from feature files and used to retrieve test data. Test data should not be passed from steps unless explicitly required by the user.**

- **Why?**
  Ensures data is retrieved dynamically based on test case identifiers, making tests more maintainable and reducing hardcoded values.

- **How?**
  - Pass TestCaseName from Background, Scenario, or Scenario Outline in feature files
  - Use `getByTestCaseName(TestCaseName)` for single data retrieval
  - Use `getAllByTestCaseName(TestCaseName)` when multiple entries share the same TestCaseName

- **Example:**

  ```gherkin
  Background:
    Given I have loaded test data for "TC-01"

  Scenario: Create new company
    When I create a company with loaded data
    Then I verify the company is created successfully
  ```

### ✅ Rule 2: Test Data Structure Standardization

The `testdata.json` file must maintain a consistent structure with top-level keys containing arrays of objects, each with a unique `TestCaseName`:

```json
{
  "products": [
    {
      "TestCaseName": "TC-04",
      "name": "Premium Laptop",
      "description": "High-performance business laptop with 16GB RAM",
      "price": 1499.99,
      "category": "Electronics",
      "inStock": true,
      "quantity": 25
    }
  ],
  "companies": [
    {
      "TestCaseName": "TC-01",
      "CompanyName": "Glenfine Technologies",
      "Industry": "Technology",
      "Status": "Active",
      "AcctNumber": "KSE975421"
    }
  ]
}
```

**Key Requirements:**

- Each top-level key contains an array of objects
- Each object must have a unique `TestCaseName` field
- Multiple entries can share the same `TestCaseName` across different sections
- The structure is generic and extensible
- Do not introduce new top-level keys for alternate flows; place scenario-specific data inside the existing section that matches the feature or module (for example, add a new contact test case under `contacts` rather than creating `contactsNegative`).

### ✅ Rule 3: Data Retrieval Functions

Use the standardized testDataManager functions for all data access:

#### Core Functions

```typescript
// Get entire test data object
const allData = testDataManager.getAll();

// Get data by TestCaseName from all sections
const data = testDataManager.getByTestCaseName('SF_OPP_01');
// Returns: { sales: {...}, opportunities: {...} }

// Get all entries with same TestCaseName across all sections (flattened)
const allMatchingData = testDataManager.getAllByTestCaseName('SF_OPP_01');

// Get all data for a specific section
const sectionData = testDataManager.getDataBySection('companies');
```

**Note:** `getByTestCaseName()` returns an object with section names as keys, containing all matching records from each section. If multiple records exist with the same TestCaseName in a section, that section's value will be an array; otherwise, it will be a single object.

#### Step Definition Implementation

```typescript
// In step definitions
Given(
  'I have loaded test data for {string}',
  async function (this: CustomWorld, testCaseName: string) {
    this.testData = testDataManager.getByTestCaseName(testCaseName);
    if (!this.testData) {
      throw new Error(`Test data not found for TestCaseName: ${testCaseName}`);
    }
  }
);

When('I create a company with loaded data', async function (this: CustomWorld) {
  const testData = this.testData;
  // Access data from specific sections
  await companyPage.createCompany(testData.companies);
});

When('I work with opportunities', async function (this: CustomWorld) {
  const testData = this.testData;
  // Access data from opportunities section
  const opportunities = testData.opportunities;
  // Handle both single object and array cases
  if (Array.isArray(opportunities)) {
    // Multiple opportunities
    opportunities.forEach(opp => processOpportunity(opp));
  } else {
    // Single opportunity
    processOpportunity(opportunities);
  }
});
```

### ✅ Rule 4: Scenario Context for Data Integrity

All retrieved test data must be stored in the scenario context object (`this.context` in Cucumber's World) to ensure data integrity across steps.

- **Why?**
  Guarantees that all steps in a scenario operate on the same data instance.

- **How?**

  ```typescript
  Given(
    'I have loaded test data for {string}',
    async function (this: CustomWorld, testCaseName: string) {
      this.context.testData = testDataManager.getByTestCaseName(testCaseName);
    }
  );

  When('I create a company with loaded data', async function (this: CustomWorld) {
    const companyData = this.context.testData;
    await companyPage.createCompany(companyData);
  });
  ```

### ✅ Rule 5: User Management System Integration

User credentials for login scenarios must be accessed through the `users.ts` utility, not through test data files.

- **Why?**
  Provides centralized user management with role-based access.

- **How?**
  ```typescript
  // In step definitions
  When('I login as an admin user', async function (this: CustomWorld) {
    await loginPage.loginWithRole('admin');
  });
  ```

### ✅ Rule 6: Environment Data Separation

**Environment configuration** (URLs, credentials from `.env` files) should be accessed via `config` object, **NOT** from test data.

```typescript
import { config } from '@/config/config';

// GOOD - Environment data
const baseURL = config.baseURL;
```

## 🔧 Implementation Examples

### Step Definition Patterns

#### ✅ Correct Implementation

```typescript
When('I login with user {string}', async function (email: string) {
  const user = testDataManager.getUserByEmail(email);
  if (!user) {
    throw new Error(`User with email ${email} not found in test data`);
  }

  await loginPage.fillEmail(user.email);
  await loginPage.fillPassword(user.password);
  await loginPage.clickLoginButton();
});
```

#### ❌ Incorrect Implementation

```typescript
When(
  'I enter email {string} and password {string}',
  async function (email: string, password: string) {
    // BAD: Hardcoded data in step definition
    await loginPage.fillEmail(email);
    await loginPage.fillPassword(password);
  }
);
```

### Feature File Patterns

#### ✅ Correct Feature File

```gherkin
@ui @login
Feature: User Login

  Background:
    Given I am on the login page

  @smoke
  Scenario: Successful admin login
    When I login with user "admin@cogmento.com"
    Then I should be redirected to the dashboard

  @negative
  Scenario: Invalid credentials
    When I enter email "invalid@test.com"
    And I enter password "wrongpassword"
    Then I should see error message "Invalid credentials"
```

#### ❌ Incorrect Feature File

```gherkin
@ui @login
Feature: User Login

  @smoke
  Scenario: Successful login
    When I enter email "admin@cogmento.com"
    And I enter password "Admin@123"
    Then I should be redirected to the dashboard
```

## ️ Test Data Structure

### testdata.json Organization

The `testdata.json` file follows the standardized structure defined in **Rule 6**. See Rule 6 above for the complete structure specification and example.

**Key Sections:**

- **`users`**: User accounts for authentication and profile testing
- **`products`**: Product data for e-commerce and inventory testing
- **`companies`**: Company information for business process testing
- **`environments`**: Environment-specific configuration data
- **`templates`**: Reusable data templates for dynamic test generation

**Note**: Always refer to **Rule 6** for the complete structure specification and examples.

## 🚨 Common Violations & Fixes

### Violation 1: Hardcoded Credentials in Feature Files

```gherkin
# BAD
When I login with "admin@cogmento.com" and "Admin@123"
```

**Fix:**

```gherkin
# GOOD
When I login with user "admin@cogmento.com"
```

### Violation 2: Environment Data in Test Data

```typescript
// BAD - Environment data in testdata.json
const apiUrl = testDataManager.getEnvironmentData('apiUrl');
```

**Fix:**

```typescript
// GOOD - Environment data from config
import { config } from '@/config/config';
const apiUrl = config.apiBaseURL;
```

### Violation 3: Data Tables with Real Values

```gherkin
# BAD
When I create user with:
  | email       | john.doe@example.com |
  | password    | MySecret123          |
  | firstName   | John                 |
```

**Fix:**

```gherkin
# GOOD
When I create a new test user
```

## 📊 Benefits

✅ **Maintainability** - Single source of truth for test data
✅ **Security** - No sensitive data in feature files
✅ **Consistency** - Standardized data access patterns
✅ **Reusability** - Same data across multiple scenarios
✅ **Scalability** - Easy to add/modify test data
✅ **CI/CD Ready** - No hardcoded values that break in different environments

## 🔍 Validation

Run these checks to ensure compliance:

1. **Feature File Check**: No hardcoded emails, passwords, or personal data
2. **Step Definition Check**: All data access through `testDataManager`
3. **Environment Check**: Environment data from `config`, not test data
4. **Data Table Check**: No sensitive data in Gherkin data tables

## 📝 Adding New Test Data

1. **Update testdata.json** with new test data
2. **Add convenience methods** to TestDataManager if needed
3. **Update step definitions** to use new data access patterns
4. **Update feature files** to reference data by keys, not values

---

**Remember: Feature files describe behavior, test data provides the context. Keep them separate! 🔒**
