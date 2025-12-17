import { setWorldConstructor } from '@cucumber/cucumber';
import { chromium, Browser, Page } from 'playwright';
import { config } from '../config/config';
import { UIActionEvidenceEntry, UIActionOptions } from './utils/uiActions';

export interface ScenarioContext {
  [key: string]: any;
}

export class CustomWorld {
  public context: ScenarioContext = {};
  public browser?: Browser;
  public page?: Page;
  public currentTestData?: any; // Stores test data for the current scenario
  public evidence: UIActionEvidenceEntry[] = [];
  public attach?: (data: any, mediaType?: string) => Promise<void> | void;

  constructor() {
    this.context = {};
    this.evidence = [];
  }

  public addEvidence(entry: UIActionEvidenceEntry): void {
    this.evidence.push(entry);
  }

  public getUiActionOptions(): UIActionOptions {
    return {
      attach: this.attach?.bind(this),
      recordEvidence: (entry: UIActionEvidenceEntry) => this.addEvidence(entry),
    };
  }

  /**
   * Initialize browser and page for UI testing
   * Note: Page objects are initialized on-demand in step definitions
   */
  async initBrowser(): Promise<void> {
    if (!this.browser) {
      console.log('🚀 Launching browser...');
      this.browser = await chromium.launch({
        headless: config.headless,
        slowMo: config.slowMo,
      });
    }

    if (!this.page) {
      console.log('📄 Creating new page...');
      this.page = await this.browser.newPage();
      await this.page.setViewportSize({
        width: config.viewportWidth,
        height: config.viewportHeight,
      });
    }

    console.log('✅ Browser and page initialized');
  }

  /**
   * Clean up browser resources
   */
  async cleanupBrowser(): Promise<void> {
    if (this.page) {
      await this.page.close();
      this.page = undefined;
    }

    if (this.browser) {
      await this.browser.close();
      this.browser = undefined;
    }

    console.log('🧹 Browser cleanup completed');
  }
}

setWorldConstructor(CustomWorld);
