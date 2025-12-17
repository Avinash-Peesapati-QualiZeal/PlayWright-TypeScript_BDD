import { APIRequestContext, expect } from '@playwright/test';
import { BaseApi, ApiResponse } from './BaseApi';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'admin' | 'user' | 'moderator';
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: 'admin' | 'user' | 'moderator';
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  role?: 'admin' | 'user' | 'moderator';
  isActive?: boolean;
}

export class UserApi extends BaseApi {
  constructor(request: APIRequestContext, baseURL?: string) {
    super(request, baseURL);
  }

  /**
   * Get all users
   */
  async getUsers(options: {
    limit?: number;
    offset?: number;
    role?: string;
    isActive?: boolean;
  } = {}): Promise<ApiResponse<User[]>> {
    const params: Record<string, string> = {};

    if (options.limit) params.limit = options.limit.toString();
    if (options.offset) params.offset = options.offset.toString();
    if (options.role) params.role = options.role;
    if (options.isActive !== undefined) params.isActive = options.isActive.toString();

    return await this.get<User[]>('/users', { params });
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<ApiResponse<User>> {
    return await this.get<User>(`/users/${userId}`);
  }

  /**
   * Create new user
   */
  async createUser(userData: CreateUserRequest): Promise<ApiResponse<User>> {
    return await this.post<User>('/users', userData);
  }

  /**
   * Update user
   */
  async updateUser(userId: string, userData: UpdateUserRequest): Promise<ApiResponse<User>> {
    return await this.put<User>(`/users/${userId}`, userData);
  }

  /**
   * Delete user
   */
  async deleteUser(userId: string): Promise<ApiResponse<void>> {
    return await this.delete<void>(`/users/${userId}`);
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    return await this.get<User>('/users/me');
  }

  /**
   * Update current user profile
   */
  async updateCurrentUser(userData: UpdateUserRequest): Promise<ApiResponse<User>> {
    return await this.put<User>('/users/me', userData);
  }

  /**
   * Search users
   */
  async searchUsers(query: string, options: {
    limit?: number;
    role?: string;
  } = {}): Promise<ApiResponse<User[]>> {
    const params: Record<string, string> = { q: query };

    if (options.limit) params.limit = options.limit.toString();
    if (options.role) params.role = options.role;

    return await this.get<User[]>('/users/search', { params });
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, newPassword: string): Promise<ApiResponse<void>> {
    return await this.put<void>(`/users/${userId}/password`, { password: newPassword });
  }

  /**
   * Upload user avatar
   */
  async uploadAvatar(userId: string, avatarFile: Buffer, filename: string): Promise<ApiResponse<{ avatarUrl: string }>> {
    const formData = {
      avatar: {
        name: filename,
        mimeType: 'image/jpeg',
        buffer: avatarFile
      }
    };

    return await this.post<{ avatarUrl: string }>(`/users/${userId}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<ApiResponse<{
    totalUsers: number;
    activeUsers: number;
    adminUsers: number;
    recentSignups: number;
  }>> {
    return await this.get('/users/stats');
  }

  /**
   * Bulk create users
   */
  async bulkCreateUsers(users: CreateUserRequest[]): Promise<ApiResponse<User[]>> {
    return await this.post<User[]>('/users/bulk', { users });
  }

  /**
   * Export users
   */
  async exportUsers(format: 'csv' | 'json' = 'json'): Promise<ApiResponse<Buffer>> {
    return await this.get<Buffer>(`/users/export`, {
      params: { format },
      headers: {
        'Accept': format === 'csv' ? 'text/csv' : 'application/json'
      }
    });
  }

  /**
   * Verify user creation
   */
  async verifyUserCreation(userData: CreateUserRequest): Promise<void> {
    const response = await this.createUser(userData);
    this.assertSuccess(response);
    this.assertResponseData(response, {
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName
    });
  }

  /**
   * Verify user retrieval
   */
  async verifyUserRetrieval(userId: string, expectedUser: Partial<User>): Promise<void> {
    const response = await this.getUserById(userId);
    this.assertSuccess(response);
    this.assertResponseData(response, expectedUser);
  }

  /**
   * Verify user update
   */
  async verifyUserUpdate(userId: string, updateData: UpdateUserRequest): Promise<void> {
    const response = await this.updateUser(userId, updateData);
    this.assertSuccess(response);

    // Verify the update was applied
    const getResponse = await this.getUserById(userId);
    this.assertSuccess(getResponse);
    this.assertResponseData(getResponse, updateData);
  }

  /**
   * Verify user deletion
   */
  async verifyUserDeletion(userId: string): Promise<void> {
    const response = await this.deleteUser(userId);
    this.assertStatus(response, 204);

    // Verify user is deleted
    const getResponse = await this.getUserById(userId);
    this.assertStatus(getResponse, 404);
  }

  /**
   * Verify user search
   */
  async verifyUserSearch(query: string, expectedResults: number): Promise<void> {
    const response = await this.searchUsers(query);
    this.assertSuccess(response);
    expect(response.data.length).toBe(expectedResults);
  }
}
