import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crustcraft-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('crustcraft-token');
      localStorage.removeItem('crustcraft-user');
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (error) => error.response?.data?.message || error.message || 'Something went wrong';
export default api;
