import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

//const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://verifie-back-i7lu.onrender.com';

export const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });

// Client "nu" : sans interceptors, sans Bearer, uniquement pour le refresh
const refreshClient = axios.create({ baseURL: API_BASE_URL, withCredentials: true });

let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => { accessToken = t; };
export const getAccessToken = () => accessToken;

let onUnauthorized: (() => void) | null = null;
export const setOnUnauthorized = (h: (() => void) | null) => { onUnauthorized = h; };

let refreshInFlight: Promise<{ accessToken: string; user: any }> | null = null;

export function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = refreshClient
      .post('/auth/refresh')
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        return data;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

interface RetriableConfig extends AxiosRequestConfig {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;

    if (
      !original ||
      error.response?.status !== 401 ||
      original._retry ||
      original._skipAuthRefresh
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      await refreshSession(); // le request interceptor remettra le nouveau token
      return api(original);
    } catch (refreshError) {
      const status = (refreshError as AxiosError).response?.status;
      // On ne déconnecte que si le serveur dit explicitement "session invalide"
      if (status === 401 || status === 403) {
        setAccessToken(null);
        onUnauthorized?.();
      }
      return Promise.reject(refreshError);
    }
  },
);