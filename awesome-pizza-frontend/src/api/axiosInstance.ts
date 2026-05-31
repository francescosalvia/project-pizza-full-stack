import axios from "axios";
import type { ApiError } from "../model/ApiModel";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080",
  headers: { "Content-Type": "application/json" },
});

// REQUEST interceptor: interceptor to add basic auth automatically
axiosInstance.interceptors.request.use((config) => {
  const auth = sessionStorage.getItem("basicAuth");
  if (auth) {
    config.headers.Authorization = auth;
  }
  return config;
});

// RESPONSE interceptor: interceptor to handle errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError: ApiError = error.response?.data ?? {
      status: 500,
      message: "Unexpected error",
      code: "UNEXPECTED_ERROR",
      dateTime: new Date().toISOString(),
    };
    return Promise.reject(apiError);
  },
);
