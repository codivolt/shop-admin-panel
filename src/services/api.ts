import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const config = error.config;
    const url = config?.url || '';

    // Only a 401 that survives the refresh attempt ends the session.
    // Network/timeout/5xx errors are rejected untouched so callers can
    // surface a message without logging the user out.
    if (status === 401 && config && !config._retry && localStorage.getItem('token') && !url.includes('/auth/login')) {
      config._retry = true;
      try {
        const refresh = await api.post('/auth/refresh', undefined, { withCredentials: true });
        localStorage.setItem('token', refresh.data.access_token);
        localStorage.setItem('user', JSON.stringify(refresh.data.user));
        config.headers.Authorization = `Bearer ${refresh.data.access_token}`;
        return api(config);
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (window.location.pathname !== '/login') window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);
