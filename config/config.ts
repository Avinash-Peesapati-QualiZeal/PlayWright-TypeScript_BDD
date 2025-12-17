import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

declare global {
  // eslint-disable-next-line no-var
  var __playwrightBddConfigCache: Config | undefined;
}

export interface Config {
  baseURL: string;
  apiBaseURL: string;
  timeout: number;
  browser: string;
  headless: boolean;
  viewportWidth: number;
  viewportHeight: number;
  slowMo: number;
  // Allow additional dynamic properties
  [key: string]: string | number | boolean | undefined;
}

interface ConfigPropertySchema {
  required: boolean;
  type: 'string' | 'number' | 'boolean';
  default?: any;
  envVar: string;
}

interface ConfigSchema {
  [key: string]: ConfigPropertySchema;
}

const CONFIG_SCHEMA: ConfigSchema = {
  baseURL: { required: true, type: 'string', envVar: 'BASE_URL' },
  apiBaseURL: { required: true, type: 'string', envVar: 'API_BASE_URL' },
  timeout: { required: false, type: 'number', default: 30000, envVar: 'TIMEOUT' },
  browser: { required: false, type: 'string', default: 'chromium', envVar: 'BROWSER' },
  headless: { required: false, type: 'boolean', default: false, envVar: 'HEADLESS' },
  viewportWidth: { required: false, type: 'number', default: 1280, envVar: 'VIEWPORT_WIDTH' },
  viewportHeight: { required: false, type: 'number', default: 720, envVar: 'VIEWPORT_HEIGHT' },
  slowMo: { required: false, type: 'number', default: 100, envVar: 'SLOW_MO' },
};

class ConfigurationManager {
  private config: Config | null = null;

  public getConfig(): Config {
    if (globalThis.__playwrightBddConfigCache) {
      this.config = globalThis.__playwrightBddConfigCache;
      return this.config;
    }

    if (!this.config) {
      this.config = this.loadConfig();
      globalThis.__playwrightBddConfigCache = this.config;
    }

    return this.config;
  }

  private loadConfig(): Config {
    // Get environment from command line or default to 'default'
    const env = process.argv.find(arg => arg.startsWith('--env='))?.split('=')[1] || 'default';

    // Construct path to environment file
    const envFilePath = path.join(process.cwd(), 'config', 'env', `.env.${env}`);

    // Check if environment file exists, fallback to default
    const actualEnvFile = fs.existsSync(envFilePath)
      ? envFilePath
      : path.join(process.cwd(), 'config', 'env', '.env.default');

    // Load environment variables
    const result = dotenv.config({ path: actualEnvFile });

    if (result.error) {
      throw new Error(`Failed to load environment file: ${actualEnvFile}`);
    }

    // Build config object based on schema
    const config: any = {};

    for (const [configKey, schema] of Object.entries(CONFIG_SCHEMA)) {
      const envValue = process.env[schema.envVar];

      if (schema.required && !envValue) {
        throw new Error(`Required environment variable ${schema.envVar} is not set`);
      }

      if (envValue !== undefined) {
        config[configKey] = this.parseValue(envValue, schema.type);
      } else if (schema.default !== undefined) {
        config[configKey] = schema.default;
      }
    }

    return config;
  }

  private parseValue(value: string, type: string): any {
    switch (type) {
      case 'number':
        return parseInt(value);
      case 'boolean':
        return value === 'true';
      default:
        return value;
    }
  }
}

// Export singleton instance
const manager = new ConfigurationManager();
export const config = manager.getConfig();

export {};
