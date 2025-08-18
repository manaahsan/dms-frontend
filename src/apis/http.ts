// src/apis/http.ts
import axios from "axios";
import type { AxiosRequestConfig } from "axios";

const baseURL =
  import.meta.env.VITE_API_BASE_URL?.toString().trim() || "/api"; // use proxy-friendly default

export const http = axios.create({
  baseURL,
  timeout: 20000,
  withCredentials: false,
});

// Attach JWT if present
http.interceptors.request.use((config: AxiosRequestConfig) => {
  const token =
    localStorage.getItem("access_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("tanstack.auth.jwt");

  if (token) {
    config.headers = {
      ...(config.headers || {}),
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

export default http;
