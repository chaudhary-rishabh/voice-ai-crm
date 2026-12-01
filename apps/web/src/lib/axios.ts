import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore, type User } from '@/stores/auth-store';
import { API_URL } from './env';

type SessionResponse = { accessToken: string; user: User };
type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

export const api = axios.create({ baseURL: `${API_URL}/api`, withCredentials: true, timeout: 20_000 });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let inFlight: Promise<string | null> | null = null;

export function refreshSession(): Promise<string | null> {
  inFlight ??= axios
    .post<SessionResponse>(`${API_URL}/api/auth/refresh`, null, { withCredentials: true })
    .then(({ data }) => {
      useAuthStore.getState().setSession(data.accessToken, data.user);
      return data.accessToken;
    })
    .catch(() => {
      useAuthStore.getState().clear();
      return null;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetriableConfig | undefined;
  const isAuthCall = config?.url?.startsWith('/auth/');
  if (error.response?.status !== 401 || !config || config._retried || isAuthCall) throw error;
  config._retried = true;
  const token = await refreshSession();
  if (!token) throw error;
  config.headers.Authorization = `Bearer ${token}`;
  return api(config);
});

type ApiErrorBody = { error?: { code?: string; message?: string; details?: { path: string; message: string }[] } };

export function errorMessage(err: unknown, fallback = 'Something went wrong. Try again.') {
  if (axios.isAxiosError<ApiErrorBody>(err)) {
    if (!err.response) return 'Cannot reach the server. Check that the API is running.';
    return err.response.data?.error?.message ?? fallback;
  }
  return err instanceof Error ? err.message : fallback;
}

export function errorCode(err: unknown) {
  return axios.isAxiosError<ApiErrorBody>(err) ? err.response?.data?.error?.code : undefined;
}
