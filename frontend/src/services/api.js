import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Check backend API health status.
 * Returns { ok: true, data } on success or { ok: false, error } on failure.
 */
export async function checkBackendHealth() {
  try {
    const response = await api.get('/health');
    return { ok: true, data: response.data };
  } catch (err) {
    const message =
      err.response?.data?.detail ||
      err.message ||
      'Unable to reach backend server';
    return { ok: false, error: message };
  }
}

export default api;
