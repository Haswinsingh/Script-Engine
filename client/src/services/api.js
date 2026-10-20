// Centralized Authentication-Aware API Configuration for Script Engine Client
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getAuthToken = () => {
  return localStorage.getItem('script_engine_token') || localStorage.getItem('token');
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('script_engine_token', token);
  } else {
    localStorage.removeItem('script_engine_token');
    localStorage.removeItem('token');
  }
};

export const fetchApi = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    // Handle non‑OK responses (including 401) uniformly
    if (!response.ok) {
      // Attempt to read a structured error from the server
      let errorMessage = `API error: ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        // ignore JSON parse errors
      }
      // If authentication failed, clear stored token
      if (response.status === 401) {
        setAuthToken(null);
      }
      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }

    if (!response.ok) {
      let errorMessage = `API error: ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {}
      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } catch (error) {
    // Only log warnings for unexpected non-401 errors
    if (error.status !== 401 && !endpoint.includes('/auth/me')) {
      console.warn(`[ScriptEngine API] Request failed for ${endpoint}:`, error.message);
    }
    throw error;
  }
};

export const api = {
  get: (endpoint, options = {}) => fetchApi(endpoint, { method: 'GET', ...options }),
  post: (endpoint, data, options = {}) => fetchApi(endpoint, { method: 'POST', body: JSON.stringify(data), ...options }),
  put: (endpoint, data, options = {}) => fetchApi(endpoint, { method: 'PUT', body: JSON.stringify(data), ...options }),
  delete: (endpoint, options = {}) => fetchApi(endpoint, { method: 'DELETE', ...options })
};

export default api;
