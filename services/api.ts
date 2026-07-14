import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { router } from "expo-router";

// ─── Configuration ─────────────────────────────────────────────────────────
// Change this to your Laravel server IP. Use your machine's local IP
// for physical devices or 10.0.2.2 for Android emulator.
const BASE_URL = "http://10.0.2.2:8000/api";
// const BASE_URL = "http://[IP_ADDRESS]/api";


// ─── Axios Instance ────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ─── Request Interceptor: Attach Bearer Token ──────────────────────────────
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync("auth_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // SecureStore not available (e.g., web)
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: Handle 401 (Token Expired) ──────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear stored token and redirect to login
      try {
        await SecureStore.deleteItemAsync("auth_token");
        await SecureStore.deleteItemAsync("user_data");
      } catch { }

      // Navigate to login (only if not already on auth pages)
      if (!error.config?.url?.includes("/login") && !error.config?.url?.includes("/register")) {
        router.replace("/(auth)/login");
      }
    }
    return Promise.reject(error);
  }
);

// ─── Helper: Get error message from API response ───────────────────────────
export function getApiErrorMessage(error: any): string {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.errors) {
    const errors = error.response.data.errors;
    const firstKey = Object.keys(errors)[0];
    return errors[firstKey]?.[0] ?? "Terjadi kesalahan.";
  }
  if (error.message === "Network Error") {
    return "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
  }
  return "Terjadi kesalahan. Silakan coba lagi.";
}

export default api;
export { BASE_URL };
