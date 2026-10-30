// Centralized Authentication-Aware API Configuration for Script Engine Client
const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string') {
    return envUrl.replace(/\/+$/, '');
  }
  return 'http://localhost:5000/api';
};

export const API_BASE_URL = getApiBaseUrl();

export const getAuthToken = () => {
  return localStorage.getItem('script_engine_token') || sessionStorage.getItem('script_engine_token') || localStorage.getItem('token');
};

export const setAuthToken = (token, rememberMe = true) => {
  if (token) {
    if (rememberMe) {
      localStorage.setItem('script_engine_token', token);
      sessionStorage.removeItem('script_engine_token');
    } else {
      sessionStorage.setItem('script_engine_token', token);
      localStorage.removeItem('script_engine_token');
    }
  } else {
    localStorage.removeItem('script_engine_token');
    localStorage.removeItem('token');
    sessionStorage.removeItem('script_engine_token');
  }
};

export const fetchApi = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const requestUrl = `${API_BASE_URL}${cleanEndpoint}`;

  try {
    const response = await fetch(requestUrl, {
      credentials: 'include', // Ensure cookies are passed and received
      ...options,
      headers
    });

    if (!response.ok) {
      let errorMessage = `API error: ${response.statusText}`;
      try {
        const errorData = await response.json();
        if (errorData && errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (e) {
        // ignore JSON parse error
      }

      // If and only if token is explicitly rejected (401), clear stored token
      if (response.status === 401) {
        setAuthToken(null);
      }

      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } catch (error) {
    if (error.status !== 401 && !endpoint.includes('/auth/me')) {
      console.warn(`[ScriptEngine API] Request failed for ${endpoint}:`, error.message);
    }

    // Enhance connection refused / reset / network errors with actionable diagnostics
    if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('network'))) {
      const networkError = new Error(
        'Unable to connect to Script Engine API server (port 5000). Please verify that the backend is started and listening.'
      );
      networkError.isNetworkError = true;
      networkError.originalMessage = error.message;
      throw networkError;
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
