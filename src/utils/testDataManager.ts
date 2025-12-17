import * as fs from 'fs';
import * as path from 'path';
import { parseJSON, stringifyJSON, deepClone } from './commonUtils';
import { FILE_PATHS } from '../constants';

export interface TestData {
  [key: string]: any[]; // Generic structure where each key contains an array of objects with TestCaseName
}

export class TestDataManager {
  private data: TestData | null = null;
  private dataPath: string;

  constructor(dataPath: string = FILE_PATHS.TEST_DATA) {
    this.dataPath = dataPath;
  }

  /**
   * Load test data from JSON file
   */
  private loadData(): TestData {
    if (this.data) {
      return deepClone(this.data);
    }

    try {
      if (!fs.existsSync(this.dataPath)) {
        // Create default test data if file doesn't exist
        this.data = this.createDefaultData();
        this.saveData();
      } else {
        const fileContent = fs.readFileSync(this.dataPath, 'utf-8');
        this.data = parseJSON<TestData>(fileContent) || this.createDefaultData();
      }

      return deepClone(this.data);
    } catch (error) {
      console.error('Error loading test data:', error);
      this.data = this.createDefaultData();
      return deepClone(this.data);
    }
  }

  /**
   * Save test data to JSON file
   */
  private saveData(): void {
    if (!this.data) return;

    try {
      const dir = path.dirname(this.dataPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(this.dataPath, stringifyJSON(this.data, true), 'utf-8');
    } catch (error) {
      console.error('Error saving test data:', error);
    }
  }

  /**
   * Get all test data from the JSON file
   */
  public getAll(): TestData {
    return this.loadData();
  }

  /**
   * Get data by TestCaseName from all sections
   * Returns an object with section names as keys, each containing the matching record(s)
   * If multiple records exist with the same TestCaseName in a section, returns array for that section
   * If only one record exists in a section, returns the single record object
   */
  public getByTestCaseName(testCaseName: string): any {
    const data = this.loadData();
    const result: any = {};

    // Search through all sections
    for (const sectionKey in data) {
      const sectionData = data[sectionKey];
      if (Array.isArray(sectionData)) {
        const matchingItems = sectionData.filter((item: any) => item.testCaseName === testCaseName);
        if (matchingItems.length > 0) {
          // If multiple items found in this section, return the array
          if (matchingItems.length > 1) {
            result[sectionKey] = matchingItems.map(item => ({
              ...item,
              section: sectionKey
            }));
          } else {
            // If single item found in this section, return it
            result[sectionKey] = {
              ...matchingItems[0],
              section: sectionKey
            };
          }
        }
      }
    }

    // If no matches found, return null
    if (Object.keys(result).length === 0) {
      console.warn(`Test data not found for TestCaseName: ${testCaseName}`);
      return null;
    }

    return result;
  }

  /**
   * Get all test data entries with the same TestCaseName across all sections
   */
  public getAllByTestCaseName(testCaseName: string): any[] {
    const data = this.loadData();
    const results: any[] = [];

    // Search through all sections
    for (const sectionKey in data) {
      const sectionData = data[sectionKey];
      if (Array.isArray(sectionData)) {
        const matchingItems = sectionData.filter((item: any) => item.testCaseName === testCaseName);
        if (matchingItems.length > 0) {
          // Add section metadata to each item
          const itemsWithMetadata = matchingItems.map(item => ({
            ...item,
            section: sectionKey
          }));
          results.push(...itemsWithMetadata);
        }
      }
    }

    return results;
  }

  /**
   * Create default test data structure
   */
  private createDefaultData(): TestData {
    return {
      products: [],
      companies: [],
      accounts: [],
      contacts: [],
      opportunities: [],
      leads: [],
      reports: []
    };
  }
}

// Export singleton instance
export const testDataManager = new TestDataManager();
