import { create, isAxiosError } from "axios";
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:8080/api";
export const client = create({ baseURL: API_URL, timeout: 15000 });
let currentToken: string | null = null;
let expire: (() => void) | undefined;
export function configureAuth(token: string | null, onExpire?: () => void) {
  currentToken = token;
  expire = onExpire;
}
client.interceptors.request.use((config) => {
  if (currentToken) config.headers.Authorization = `Bearer ${currentToken}`;
  return config;
});
client.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && currentToken) expire?.();
    return Promise.reject(error);
  },
);
export function errorMessage(error: unknown): string {
  if (isAxiosError(error))
    return (
      error.response?.data?.message ||
      (error.code === "ECONNABORTED"
        ? "The server took too long. Try again."
        : `Cannot reach the API. Check that the backend is running at ${API_URL}.`)
    );
  return error instanceof Error
    ? error.message
    : "Something went wrong. Try again.";
}
