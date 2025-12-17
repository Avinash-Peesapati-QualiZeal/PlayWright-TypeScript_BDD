// Application Constants
export const APP_CONSTANTS = {
  TIMEOUTS: {
    SHORT: 5000,
    MEDIUM: 10000,
    LONG: 30000,
    EXTRA_LONG: 60000
  },
  /**
   * Playwright MCP-recorded selectors that are stable across Salesforce Lightning sessions.
   */
  SELECTORS: {
    LOADING_SPINNER:
      ':is(.slds-spinner, lightning-spinner, .forceSpinner, .waitingSearchDiv, [data-component-name="OneMomentPleaseDialog"])',
    GLOBAL_TOAST: '.forceToastMessage',
    ERROR_MESSAGE: '.forceToastMessage.forceToastMessage--error, .errorMsg, .slds-text-color_error',
    SUCCESS_MESSAGE: '.forceToastMessage.forceToastMessage--success, .slds-text-color_success'
  },
  URLS: {
    LOGIN: '/lightning/login.jsp',
    DASHBOARD: '/lightning/page/home',
    PROFILE: '/lightning/settings/personal/PersonalInformation/home'
  }
} as const;

// Test Data Constants
export const TEST_DATA_CONSTANTS = {
  VALID_EMAIL_DOMAIN: '@example.com',
  DEFAULT_PASSWORD: 'ChangeMe!23',
  PHONE_NUMBER_PREFIX: '+1'
} as const;

// API Constants
export const API_CONSTANTS = {
  ENDPOINTS: {
    USERS: '/services/data/v60.0/sobjects/User',
    PRODUCTS: '/services/data/v60.0/sobjects/Product2',
    ORDERS: '/services/data/v60.0/sobjects/Order'
  },
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
  },
  HEADERS: {
    CONTENT_TYPE_JSON: 'application/json',
    CONTENT_TYPE_FORM: 'application/x-www-form-urlencoded'
  }
} as const;

// Browser Constants
export const BROWSER_CONSTANTS = {
  VIEWPORTS: {
    MOBILE: { width: 390, height: 844 }, // iPhone 15 Pro reference
    TABLET: { width: 820, height: 1180 }, // iPad Air portrait
    DESKTOP: { width: 1440, height: 900 },
    LARGE_DESKTOP: { width: 1920, height: 1080 }
  },
  BROWSERS: {
    CHROMIUM: 'chromium',
    FIREFOX: 'firefox',
    WEBKIT: 'webkit'
  }
} as const;

// File Paths
export const FILE_PATHS = {
  TEST_DATA: 'test-data/testdata.json',
  SCREENSHOTS: 'reports/screenshots/',
  REPORTS: 'reports/',
  TEMP: '.tmp/'
} as const;

// Validation Constants
export const VALIDATION_CONSTANTS = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  PHONE_REGEX: /^\+?[\d\s\-\(\)]+$/,
  NAME_MAX_LENGTH: 80
} as const;
