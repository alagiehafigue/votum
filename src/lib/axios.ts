import axios from "axios";

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  },
});

// The access token lives in memory only (never localStorage); AuthContext keeps it up to date.
let accessToken: string | null = null;

export const setStoredAccessToken = (token: string | null) => {
  accessToken = token;
};

// Send the access token with every request so protected routes know who is asking.
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// When the access token has expired, get a new one with the refresh cookie and retry once.
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.includes('/auth/');
    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        const { data } = await api.post('/auth/refresh');
        setStoredAccessToken(data.accessToken);
        return api(original);
      } catch {
        setStoredAccessToken(null);
      }
    }
    return Promise.reject(error);
  }
);

export default api;