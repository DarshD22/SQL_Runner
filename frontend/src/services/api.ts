// API base URL - can be configured via environment variable
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: any;
  includeCredentials?: boolean;
  headers?: Record<string, string>;
}

interface ApiError {
  detail?: string;
  message?: string;
  error?: string;
}

/**
 * Generic API request wrapper
 * Handles authentication, error handling, and JSON parsing
 */
export async function request<T = any>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    method = 'GET',
    body = null,
    includeCredentials = true,
    headers = {},
  } = options;

  // Get token from localStorage
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;

  // Build headers
  const requestHeaders: HeadersInit = {
    ...headers,
  };

  // Add Content-Type for JSON body
  if (body) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  // Add Authorization header if token exists
  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }

  // Build request config
  const config: RequestInit = {
    method,
    headers: requestHeaders,
  };

  // Add credentials if needed (for HttpOnly cookies)
  if (includeCredentials) {
    config.credentials = 'include';
  }

  // Add body if present
  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, config);

    // Try to parse response as JSON
    let data: any;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    // Handle non-OK responses
    if (!response.ok) {
      const errorMessage = getErrorMessage(data);
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    // Re-throw fetch errors
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('An unexpected error occurred');
  }
}

/**
 * Extract error message from API response
 */
function getErrorMessage(data: ApiError | string): string {
  if (typeof data === 'string') {
    return data;
  }
  
  return data.detail || data.message || data.error || 'An error occurred';
}

/**
 * Convenience methods for common HTTP verbs
 */
export const api = {
  get: <T = any>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),

  post: <T = any>(path: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),

  put: <T = any>(path: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PUT', body }),

  delete: <T = any>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),

  patch: <T = any>(path: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
};