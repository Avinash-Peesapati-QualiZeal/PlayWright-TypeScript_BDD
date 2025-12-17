import { Page, Locator } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { APP_CONSTANTS, FILE_PATHS } from '../constants';

export interface UIActionEvidenceEntry {
  type: 'screenshot';
  label: string;
  path: string;
  timestamp: string;
}

export interface UIActionOptions {
  attach?: (data: Buffer | string, mediaType?: string) => Promise<void> | void;
  recordEvidence?: (entry: UIActionEvidenceEntry) => void;
}

export class UIActions {
  private page: Page;
  private attach?: (data: Buffer | string, mediaType?: string) => Promise<void> | void;
  private recordEvidence?: (entry: UIActionEvidenceEntry) => void;

  constructor(page: Page, options: UIActionOptions = {}) {
    this.page = page;
    this.attach = options.attach;
    this.recordEvidence = options.recordEvidence;
  }

  private resolveLocator(locator: Locator | string): Locator {
    return typeof locator === 'string' ? this.page.locator(locator) : locator;
  }

  /**
   * Get element by role (MCP-recommended, user-facing selector)
   */
  getByRole(
    role:
      | 'alert'
      | 'alertdialog'
      | 'application'
      | 'article'
      | 'banner'
      | 'blockquote'
      | 'button'
      | 'caption'
      | 'cell'
      | 'checkbox'
      | 'code'
      | 'columnheader'
      | 'combobox'
      | 'complementary'
      | 'contentinfo'
      | 'definition'
      | 'deletion'
      | 'dialog'
      | 'directory'
      | 'document'
      | 'emphasis'
      | 'feed'
      | 'figure'
      | 'form'
      | 'generic'
      | 'grid'
      | 'gridcell'
      | 'group'
      | 'heading'
      | 'img'
      | 'insertion'
      | 'link'
      | 'list'
      | 'listbox'
      | 'listitem'
      | 'log'
      | 'main'
      | 'marquee'
      | 'math'
      | 'meter'
      | 'menu'
      | 'menubar'
      | 'menuitem'
      | 'menuitemcheckbox'
      | 'menuitemradio'
      | 'navigation'
      | 'none'
      | 'note'
      | 'option'
      | 'paragraph'
      | 'presentation'
      | 'progressbar'
      | 'radio'
      | 'radiogroup'
      | 'region'
      | 'row'
      | 'rowgroup'
      | 'rowheader'
      | 'scrollbar'
      | 'search'
      | 'searchbox'
      | 'separator'
      | 'slider'
      | 'spinbutton'
      | 'status'
      | 'strong'
      | 'subscript'
      | 'superscript'
      | 'switch'
      | 'tab'
      | 'table'
      | 'tablist'
      | 'tabpanel'
      | 'term'
      | 'textbox'
      | 'time'
      | 'timer'
      | 'toolbar'
      | 'tooltip'
      | 'tree'
      | 'treegrid'
      | 'treeitem',
    options?: {
      checked?: boolean;
      disabled?: boolean;
      exact?: boolean;
      expanded?: boolean;
      includeHidden?: boolean;
      level?: number;
      name?: string | RegExp;
      pressed?: boolean;
      selected?: boolean;
    }
  ): Locator {
    return this.page.getByRole(role, options);
  }

  /**
   * Get element by label (MCP-recommended for form inputs)
   */
  getByLabel(text: string | RegExp, options?: { exact?: boolean }): Locator {
    return this.page.getByLabel(text, options);
  }

  /**
   * Get element by text content (MCP-recommended for readable elements)
   */
  getByText(text: string | RegExp, options?: { exact?: boolean }): Locator {
    return this.page.getByText(text, options);
  }

  /**
   * Get element by test ID
   */
  getByTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  /**
   * Get element by title attribute
   */
  getByTitle(text: string | RegExp, options?: { exact?: boolean }): Locator {
    return this.page.getByTitle(text, options);
  }

  /**
   * Get element by placeholder text
   */
  getByPlaceholder(text: string | RegExp, options?: { exact?: boolean }): Locator {
    return this.page.getByPlaceholder(text, options);
  }

  /**
   * Get element by alt text (for images)
   */
  getByAltText(text: string | RegExp, options?: { exact?: boolean }): Locator {
    return this.page.getByAltText(text, options);
  }

  /**
   * Navigate to URL
   */
  async goto(
    url: string,
    options?: {
      timeout?: number;
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit';
    }
  ): Promise<void> {
    await this.page.goto(url, options);
  }

  /**
   * Get current page URL
   */
  getUrl(): string {
    return this.page.url();
  }

  /**
   * Wait for URL to match pattern or predicate
   */
  async waitForUrl(
    url: string | RegExp | ((url: URL) => boolean),
    options?: {
      timeout?: number;
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit';
    }
  ): Promise<void> {
    await this.page.waitForURL(url, options);
  }

  /**
   * Execute custom function in page context
   */
  async waitForFunction<R>(
    pageFunction: string | ((arg?: any) => R | Promise<R>),
    options?: { timeout?: number; polling?: number | 'raf' }
  ): Promise<void> {
    await this.page.waitForFunction(pageFunction, undefined, options);
  }

  /**
   * Click on an element with optional wait conditions
   */
  async click(
    locator: Locator | string,
    options: {
      timeout?: number;
      force?: boolean;
      waitForNavigation?: boolean;
    } = {}
  ): Promise<void> {
    const element = this.resolveLocator(locator);

    if (options.waitForNavigation) {
      await Promise.all([
        this.page.waitForLoadState('networkidle'),
        element.click({ timeout: options.timeout, force: options.force }),
      ]);
    } else {
      await element.click({ timeout: options.timeout, force: options.force });
    }
  }

  /**
   * Fill text in an input field
   */
  async fill(
    locator: Locator | string,
    value: string,
    options: { timeout?: number; clear?: boolean } = {}
  ): Promise<void> {
    const element = this.resolveLocator(locator);

    if (options.clear !== false) {
      await element.clear();
    }
    await element.fill(value, { timeout: options.timeout });
  }

  /**
   * Type text with human-like delays
   */
  async type(
    locator: Locator | string,
    value: string,
    options: { delay?: number; timeout?: number } = {}
  ): Promise<void> {
    const element = this.resolveLocator(locator);
    await element.type(value, {
      delay: options.delay || 100,
      timeout: options.timeout,
    });
  }

  /**
   * Press a keyboard key (useful for key press simulations)
   */
  async pressKey(key: string, options: { delay?: number } = {}): Promise<void> {
    await this.page.keyboard.press(key, options);
  }

  /**
   * Hover over an element
   */
  async hover(locator: Locator | string, options: { timeout?: number } = {}): Promise<void> {
    const element = this.resolveLocator(locator);
    await element.hover({ timeout: options.timeout });
  }

  /**
   * Wait for element to be visible
   */
  async waitForVisible(
    locator: Locator | string,
    timeout: number = APP_CONSTANTS.TIMEOUTS.MEDIUM
  ): Promise<void> {
    const element = this.resolveLocator(locator);
    await element.waitFor({ state: 'visible', timeout });
  }

  /**
   * Wait for element to be hidden
   */
  async waitForHidden(
    locator: Locator | string,
    timeout: number = APP_CONSTANTS.TIMEOUTS.MEDIUM
  ): Promise<void> {
    const element = this.resolveLocator(locator);
    await element.waitFor({ state: 'hidden', timeout });
  }

  /**
   * Check if element is visible
   */
  async isVisible(
    locator: Locator | string,
    timeout: number = APP_CONSTANTS.TIMEOUTS.SHORT
  ): Promise<boolean> {
    try {
      const element = this.resolveLocator(locator);
      await element.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      console.log(`⚠️ Element not visible: ${locator}`);
      return false;
    }
  }

  /**
   * Get text content of an element
   */
  async getText(locator: Locator | string, options: { timeout?: number } = {}): Promise<string> {
    const element = this.resolveLocator(locator);
    return (await element.textContent({ timeout: options.timeout })) || '';
  }

  /**
   * Get attribute value of an element
   */
  async getAttribute(
    locator: Locator | string,
    attribute: string,
    options: { timeout?: number } = {}
  ): Promise<string | null> {
    const element = this.resolveLocator(locator);
    return await element.getAttribute(attribute, { timeout: options.timeout });
  }

  /**
   * Select option from dropdown
   */
  async selectOption(
    locator: Locator | string,
    value: string | string[],
    options: { timeout?: number } = {}
  ): Promise<void> {
    const element = this.resolveLocator(locator);
    await element.selectOption(value, { timeout: options.timeout });
  }

  /**
   * MCP-recorded helper: search within a Lightning lookup and select a matching option
   */
  async searchAndSelectLookupOption(
    searchInput: Locator | string,
    searchText: string,
    options: {
      optionText?: string;
      exact?: boolean;
      timeout?: number;
    } = {}
  ): Promise<void> {
    const {
      optionText = searchText,
      exact = true,
      timeout = APP_CONSTANTS.TIMEOUTS.MEDIUM,
    } = options;
    const input = this.resolveLocator(searchInput);

    await input.click();
    await input.fill(searchText, { timeout });
    const escapeForRegExp = (value: string): string =>
      value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const optionLocator = exact
      ? this.page.getByRole('option', { name: optionText, exact: true })
      : this.page.getByRole('option', { name: new RegExp(escapeForRegExp(optionText), 'i') });

    await optionLocator.first().waitFor({ state: 'visible', timeout });
    await optionLocator.first().click();
  }

  /**
   * Take screenshot of element or page
   */
  async takeScreenshot(name: string, locator?: Locator | string): Promise<string | null> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${name}-${timestamp}.png`;
      const screenshotsRoot = path.join(process.cwd(), FILE_PATHS.SCREENSHOTS);

      if (!fs.existsSync(screenshotsRoot)) {
        fs.mkdirSync(screenshotsRoot, { recursive: true });
      }

      const filePath = path.join(screenshotsRoot, filename);

      if (locator) {
        const element = this.resolveLocator(locator);
        const buffer = await element.screenshot({ path: filePath, timeout: 5000 });
        await this.attachScreenshot(buffer, filename, filePath);
      } else {
        const buffer = await this.page.screenshot({ path: filePath, timeout: 5000 });
        await this.attachScreenshot(buffer, filename, filePath);
      }

      return path.relative(process.cwd(), filePath);
    } catch (error) {
      console.log(
        `⚠️ Screenshot failed: ${error instanceof Error ? error.message : String(error)}`
      );
      return null;
    }
  }

  /**
   * Scroll element into view
   */
  async scrollIntoView(
    locator: Locator | string,
    options: { timeout?: number } = {}
  ): Promise<void> {
    const element = this.resolveLocator(locator);
    await element.scrollIntoViewIfNeeded({ timeout: options.timeout });
  }

  /**
   * Wait for page to load completely
   */
  async waitForPageLoad(timeout: number = APP_CONSTANTS.TIMEOUTS.LONG): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded', { timeout });

    try {
      await this.page.waitForLoadState('networkidle', { timeout });
    } catch (error) {
      console.log(
        `⚠️ Network idle wait skipped: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Wait for provided loader selectors to become hidden
   */
  async waitForLoadersToDisappear(
    loaders: Array<Locator | string>,
    timeout: number = APP_CONSTANTS.TIMEOUTS.MEDIUM
  ): Promise<void> {
    for (const loader of loaders) {
      await this.waitForLoaderToDisappear(loader, timeout);
    }
  }

  /**
   * Wait for a single loader to disappear
   */
  async waitForLoaderToDisappear(
    loader: Locator | string,
    timeout: number = APP_CONSTANTS.TIMEOUTS.MEDIUM
  ): Promise<void> {
    const element = this.resolveLocator(loader);

    try {
      const count = await element.count().catch(() => 0);

      if (count === 0) {
        return;
      }

      for (let index = 0; index < count; index += 1) {
        await element.nth(index).waitFor({ state: 'hidden', timeout });
      }
    } catch (error) {
      console.log(
        `⚠️ Loader still visible after timeout: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Handle alert dialogs
   */
  async handleAlert(action: 'accept' | 'dismiss' = 'accept'): Promise<void> {
    const dialogPromise = this.page.waitForEvent('dialog');
    const dialog = await dialogPromise;

    if (action === 'accept') {
      await dialog.accept();
    } else {
      await dialog.dismiss();
    }
  }

  private async attachScreenshot(
    buffer: Buffer,
    label: string,
    absolutePath: string
  ): Promise<void> {
    if (this.attach) {
      try {
        await this.attach(buffer, 'image/png');
      } catch (error) {
        console.log(
          `⚠️ Attaching screenshot failed: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }

    if (this.recordEvidence) {
      this.recordEvidence({
        type: 'screenshot',
        label,
        path: path.relative(process.cwd(), absolutePath),
        timestamp: new Date().toISOString(),
      });
    }
  }
}

// Factory function to create UIActions instance
export function createUIActions(page: Page, options: UIActionOptions = {}): UIActions {
  return new UIActions(page, options);
}
