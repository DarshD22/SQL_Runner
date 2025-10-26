import { api } from './api';

// Types
export interface User {
  id: number;
  username: string;
  created_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

/**
 * Register a new user
 */
export async function register(credentials: RegisterCredentials): Promise<User> {
  const response = await api.post<User>('/auth/register', credentials);
  return response;
}

/**
 * Login user and return access token + user info
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>('/auth/login', credentials);
  
  // Store token in localStorage
  if (response.access_token) {
    localStorage.setItem('access_token', response.access_token);
  }
  
  return response;
}

/**
 * Logout user
 * Clears token from localStorage and calls logout endpoint
 */
export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    console.error('Logout request failed:', error);
  } finally {
    // Always clear token, even if request fails
    localStorage.removeItem('access_token');
  }
}

/**
 * Get current authenticated user info
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const user = await api.get<User>('/auth/me');
    return user;
  } catch (error) {
    console.error('Failed to get current user:', error);
    return null;
  }
}

/**
 * Check if user is authenticated (has valid token)
 */
export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('access_token');
}

/**
 * Get stored access token
 */
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

/**
 * Store access token
 */
export function setAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('access_token', token);
}

/**
 * Clear access token
 */
export function clearAccessToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('access_token');
}