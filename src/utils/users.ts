// src/utils/users.ts

/**
 * User interface for test user management
 */
export interface User {
  role: string;
  username: string;
  password: string;
}

/**
 * Test users configuration
 * Note: In production, consider loading passwords from environment variables
 * or a secure secrets manager instead of hardcoding them
 */
const TEST_USERS: User[] = [
  {
    role: 'admin',
    username: 'vignesh.ponna900@agentforce.com',
    password: 'Password@123',
  },
  {
    role: 'sales representative',
    username: 'navya.mancharla@agentforce.com',
    password: 'navya@123',
  },
  {
    role: 'manager',
    username: 'manager@agentforce.com',
    password: 'manager@123',
  },
  {
    role: 'readonly',
    username: 'readonly@agentforce.com',
    password: 'readonly@123',
  },
];

/**
 * Get user by role
 * @param role - The role to search for
 * @returns User object or undefined if not found
 */
export function getUserByRole(role: string): User | undefined {
  return TEST_USERS.find(user => user.role.toLowerCase() === role.toLowerCase());
}

/**
 * Get all users
 * @returns Array of all test users
 */
export function getAllUsers(): User[] {
  return [...TEST_USERS]; // Return a copy to prevent mutation
}

/**
 * Get a random user from the test users
 * @returns Random User object
 */
export function getRandomUser(): User {
  const randomIndex = Math.floor(Math.random() * TEST_USERS.length);
  return TEST_USERS[randomIndex];
}

/**
 * Get user by username
 * @param username - The username to search for
 * @returns User object or undefined if not found
 */
export function getUserByUsername(username: string): User | undefined {
  return TEST_USERS.find(user => user.username.toLowerCase() === username.toLowerCase());
}

/**
 * Get all users with a specific role (case-insensitive)
 * @param role - The role to filter by
 * @returns Array of users with the specified role
 */
export function getUsersByRole(role: string): User[] {
  return TEST_USERS.filter(user => user.role.toLowerCase() === role.toLowerCase());
}

/**
 * Check if a user exists by role
 * @param role - The role to check
 * @returns true if user exists, false otherwise
 */
export function userExists(role: string): boolean {
  return getUserByRole(role) !== undefined;
}
