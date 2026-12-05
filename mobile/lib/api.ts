import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const RAW = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.myschool.co.tz';
export const BASE_URL = RAW.replace(/\/$/, '');

let token: string | null = null;
export const setToken = (t: string | null) => { token = t; };
export const getToken = () => token;
export const authHeader = () => ({ Authorization: `Bearer ${token}` });

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

export const api = axios.create({ baseURL: BASE_URL, timeout: 20000 });

api.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) onUnauthorized();
    return Promise.reject(err);
  },
);

/** Human-readable message from an axios error. */
export function errText(err: any, fallback = 'Something went wrong'): string {
  const msg = err?.response?.data?.message;
  if (msg) return msg;
  if (err?.code === 'ECONNABORTED' || err?.message === 'Network Error') {
    return 'Cannot reach the server. Check your connection and the API address.';
  }
  return fallback;
}

export const storage = {
  get: (key: string) => SecureStore.getItemAsync(key).catch(() => null),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  del: (key: string) => SecureStore.deleteItemAsync(key),
};
