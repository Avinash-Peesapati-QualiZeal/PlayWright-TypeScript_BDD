import { APIRequestContext, expect } from '@playwright/test';
import { config } from '../../config/config';
import { API_CONSTANTS } from '../constants';

export interface ApiResponse<T = any> {
  status: number;
  data: T;
  headers: Record<string, string>;
  ok: boolean;
}

export interface ApiError {
  message: string;
  status: number;
  details?: any;
}

export class BaseApi {
  protected request: APIRequestContext;
  protected baseURL: string;

  constructor(request: APIRequestContext, baseURL?: string) {
    this.request = request;
    this.baseURL = baseURL || config.apiBaseURL;
  }

  /**
   * Perform GET request
   */
  protected async get<T = any>(
    endpoint: string,
    options: {
      headers?: Record<string, string>;
      params?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(endpoint, options.params);

    const response = await this.request.get(url, {
      headers: {
        'Content-Type': API_CONSTANTS.HEADERS.CONTENT_TYPE_JSON,
        ...options.headers
      },
      timeout: options.timeout || config.timeout
    });

    return await this.handleResponse<T>(response);
  }

  /**
   * Perform POST request
   */
  protected async post<T = any>(
    endpoint: string,
    data?: any,
    options: {
      headers?: Record<string, string>;
      params?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(endpoint, options.params);

    const response = await this.request.post(url, {
      data: data,
      headers: {
        'Content-Type': API_CONSTANTS.HEADERS.CONTENT_TYPE_JSON,
        ...options.headers
      },
      timeout: options.timeout || config.timeout
    });

    return await this.handleResponse<T>(response);
  }

  /**
   * Perform PUT request
   */
  protected async put<T = any>(
    endpoint: string,
    data?: any,
    options: {
      headers?: Record<string, string>;
      params?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(endpoint, options.params);

    const response = await this.request.put(url, {
      data: data,
      headers: {
        'Content-Type': API_CONSTANTS.HEADERS.CONTENT_TYPE_JSON,
        ...options.headers
      },
      timeout: options.timeout || config.timeout
    });

    return await this.handleResponse<T>(response);
  }

  /**
   * Perform PATCH request
   */
  protected async patch<T = any>(
    endpoint: string,
    data?: any,
    options: {
      headers?: Record<string, string>;
      params?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(endpoint, options.params);

    const response = await this.request.patch(url, {
      data: data,
      headers: {
        'Content-Type': API_CONSTANTS.HEADERS.CONTENT_TYPE_JSON,
        ...options.headers
      },
      timeout: options.timeout || config.timeout
    });

    return await this.handleResponse<T>(response);
  }

  /**
   * Perform DELETE request
   */
  protected async delete<T = any>(
    endpoint: string,
    options: {
      headers?: Record<string, string>;
      params?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(endpoint, options.params);

    const response = await this.request.delete(url, {
      headers: {
        'Content-Type': API_CONSTANTS.HEADERS.CONTENT_TYPE_JSON,
        ...options.headers
      },
      timeout: options.timeout || config.timeout
    });

    return await this.handleResponse<T>(response);
  }

  /**
   * Build complete URL with query parameters
   */
  private buildUrl(endpoint: string, params?: Record<string, string>): string {
    const baseUrl = this.baseURL.endsWith('/') ? this.baseURL.slice(0, -1) : this.baseURL;
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${baseUrl}${cleanEndpoint}`;

    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams(params);
      return `${url}?${searchParams.toString()}`;
    }

    return url;
  }

  /**
   * Handle API response
   */
  private async handleResponse<T>(response: any): Promise<ApiResponse<T>> {
    const status = response.status();
    const headers = this.parseHeaders(response.headers());
    let data: T;

    try {
      const responseText = await response.text();
      data = responseText ? JSON.parse(responseText) : null;
    } catch (error) {
      data = null as any;
    }

    const apiResponse: ApiResponse<T> = {
      status,
      data,
      headers,
      ok: response.ok()
    };

    return apiResponse;
  }

  /**
   * Parse response headers
   */
  private parseHeaders(headers: any): Record<string, string> {
    const parsedHeaders: Record<string, string> = {};

    for (const [key, value] of Object.entries(headers)) {
      parsedHeaders[key] = Array.isArray(value) ? value[0] : value as string;
    }

    return parsedHeaders;
  }

  /**
   * Assert response status
   */
  protected assertStatus(response: ApiResponse, expectedStatus: number): void {
    expect(response.status).toBe(expectedStatus);
  }

  /**
   * Assert response is successful (2xx)
   */
  protected assertSuccess(response: ApiResponse): void {
    expect(response.ok).toBe(true);
    expect(response.status).toBeGreaterThanOrEqual(200);
    expect(response.status).toBeLessThan(300);
  }

  /**
   * Assert response contains expected data
   */
  protected assertResponseData<T>(
    response: ApiResponse<T>,
    expectedData: Partial<T>
  ): void {
    for (const [key, value] of Object.entries(expectedData)) {
      expect((response.data as any)[key]).toEqual(value);
    }
  }

  /**
   * Create authorization header
   */
  protected createAuthHeader(token: string): Record<string, string> {
    return {
      'Authorization': `Bearer ${token}`
    };
  }

  /**
   * Handle API errors
   */
  protected handleApiError(response: ApiResponse): ApiError {
    return {
      message: response.data?.message || 'API request failed',
      status: response.status,
      details: response.data
    };
  }

  /**
   * Wait for API response (for testing purposes)
   */
  protected async waitForResponse(
    urlPattern: string | RegExp,
    options: { timeout?: number } = {}
  ): Promise<any> {
    // This would be implemented when using Playwright's page context
    // For now, return a resolved promise
    return Promise.resolve();
  }

  /**
   * Public method to make GET requests (for use in step definitions)
   */
  public async makeGetRequest<T = any>(
    endpoint: string,
    options: {
      headers?: Record<string, string>;
      params?: Record<string, string>;
      timeout?: number;
    } = {}
  ): Promise<ApiResponse<T>> {
    return await this.get<T>(endpoint, options);
  }
}
