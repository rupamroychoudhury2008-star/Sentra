/**
 * Singleton Axios client for Sentra's REST API.
 *
 * This file intentionally exposes a generic, fully-typed HTTP client
 * (get/post/put/patch/delete) rather than hardcoded endpoint methods like
 * `getPrediction()` or `getThreats()`, since the actual FastAPI route paths
 * and response schemas haven't been confirmed yet. Once you share those,
 * the recommended pattern is a separate `src/api/endpoints/*.ts` file per
 * resource (e.g. `predictions.ts`, `threats.ts`) that imports `apiClient`
 * from here and calls `apiClient.get<PredictionResponse>("/predict")`,
 * keeping this file backend-shape-agnostic.
 */

import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_BASE_URL = "http://localhost:8000";

const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  DEFAULT_BASE_URL;

const API_TIMEOUT_MS: number = (() => {
  const raw = import.meta.env.VITE_API_TIMEOUT_MS as string | undefined;
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TIMEOUT_MS;
})();

export type ApiErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "SERVER_ERROR"
  | "UNKNOWN_ERROR";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  status: number | null;
  details: unknown;
}

function resolveErrorCode(error: AxiosError): ApiErrorCode {
  if (error.code === "ECONNABORTED") {
    return "TIMEOUT";
  }

  if (!error.response) {
    return "NETWORK_ERROR";
  }

  switch (error.response.status) {
    case 401:
      return "UNAUTHORIZED";
    case 403:
      return "FORBIDDEN";
    case 404:
      return "NOT_FOUND";
    case 422:
      return "VALIDATION_ERROR";
    default:
      return error.response.status >= 500 ? "SERVER_ERROR" : "UNKNOWN_ERROR";
  }
}

function resolveErrorMessage(error: AxiosError): string {
  const data = error.response?.data as
    | { message?: string; detail?: string }
    | undefined;

  if (data?.message) {
    return data.message;
  }

  if (data?.detail) {
    return data.detail;
  }

  if (error.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }

  if (!error.response) {
    return "Unable to reach the server. Check your connection.";
  }

  return error.message || "An unexpected error occurred.";
}

function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    return {
      code: resolveErrorCode(error),
      message: resolveErrorMessage(error),
      status: error.response?.status ?? null,
      details: error.response?.data ?? null,
    };
  }

  if (error instanceof Error) {
    return {
      code: "UNKNOWN_ERROR",
      message: error.message,
      status: null,
      details: null,
    };
  }

  return {
    code: "UNKNOWN_ERROR",
    message: "An unexpected error occurred.",
    status: null,
    details: error,
  };
}

function getAuthToken(): string | null {
  return window.localStorage.getItem("sentra_auth_token");
}

class ApiClient {
  private static instance: ApiClient | null = null;
  private readonly client: AxiosInstance;

  private constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT_MS,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    this.registerInterceptors();
  }

  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  private registerInterceptors(): void {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = getAuthToken();

        if (token) {
          const headers = AxiosHeaders.from(config.headers);
          headers.set("Authorization", `Bearer ${token}`);
          config.headers = headers;
        }

        return config;
      },
      (error: unknown) => Promise.reject(normalizeError(error)),
    );

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: unknown) => Promise.reject(normalizeError(error)),
    );
  }

  public async get<TResponse>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<TResponse> {
    const response = await this.client.get<TResponse>(url, config);
    return response.data;
  }

  public async post<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ): Promise<TResponse> {
    const response = await this.client.post<TResponse>(url, body, config);
    return response.data;
  }

  public async put<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ): Promise<TResponse> {
    const response = await this.client.put<TResponse>(url, body, config);
    return response.data;
  }

  public async patch<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    config?: AxiosRequestConfig,
  ): Promise<TResponse> {
    const response = await this.client.patch<TResponse>(url, body, config);
    return response.data;
  }

  public async delete<TResponse>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<TResponse> {
    const response = await this.client.delete<TResponse>(url, config);
    return response.data;
  }

  public getRawClient(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = ApiClient.getInstance();
export type { AxiosRequestConfig };
export default apiClient;