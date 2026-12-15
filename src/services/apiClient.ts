/**
 * Centralized HTTP API Client
 * Madrassa Management Information System (MIS)
 *
 * Handles HTTP requests, automatic outgoing JSON payload sanitization,
 * JWT Bearer token attachment (localStorage / sessionStorage), base URL resolution,
 * and unified error extraction aligned with the 38-table Express backend.
 */

import type { Role } from "@/types/auth";
import { sanitizeObjectPayload } from "@/utils/security";

export const AUTH_TOKEN_KEY = "madrassa_jwt_token";
export const AUTH_USER_KEY = "madrassa_auth_user";
export const AUTH_EXPIRED_EVENT = "madrassa:auth-expired";
const LEGACY_STORAGE_KEYS = ["madrassa_dev_role", "madrassa_auth_session_v1"];
const DEFAULT_TIMEOUT_MS = 25000;

// Environment-configured API Base URL
const DEFAULT_API_BASE_URL = "http://localhost:5000";

export function getApiBaseUrl(): string {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "");
  }
  return DEFAULT_API_BASE_URL;
}

/**
 * Storage helpers for authentication token and user identity cache.
 * Supports "Keep me logged in": localStorage when rememberMe=true, sessionStorage when false.
 */
export function getStoredToken(): string | null {
  if (typeof localStorage !== "undefined") {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) return token;
  }
  if (typeof sessionStorage !== "undefined") {
    const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
    if (token) return token;
  }
  return null;
}

export function isPersistentSession(): boolean {
  if (typeof localStorage !== "undefined") {
    return Boolean(localStorage.getItem(AUTH_TOKEN_KEY));
  }
  return true;
}

export function setStoredToken(token: string, rememberMe = true): void {
  if (rememberMe) {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } else {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    }
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }
}

export function removeStoredToken(): void {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

export interface CachedAuthUser {
  userId: string;
  username: string;
  fullName?: string | null;
  email?: string | null;
  role: Role;
  staffId?: number | null;
  studentId?: number | null;
  mustChangePassword?: boolean;
  lastLoginAt?: string | null;
  profilePicture?: string | null;
}

export function getStoredUser(): CachedAuthUser | null {
  const readFrom = (storage: Storage | undefined): CachedAuthUser | null => {
    if (!storage) return null;
    try {
      const raw = storage.getItem(AUTH_USER_KEY);
      return raw ? (JSON.parse(raw) as CachedAuthUser) : null;
    } catch {
      return null;
    }
  };

  return (
    readFrom(typeof localStorage !== "undefined" ? localStorage : undefined) ??
    readFrom(typeof sessionStorage !== "undefined" ? sessionStorage : undefined)
  );
}

export function setStoredUser(user: CachedAuthUser, rememberMe = true): void {
  const serialized = JSON.stringify(user);
  if (rememberMe) {
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(AUTH_USER_KEY, serialized);
      } catch {
        // Storage unavailable or quota exceeded
      }
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(AUTH_USER_KEY);
    }
  } else {
    if (typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.setItem(AUTH_USER_KEY, serialized);
      } catch {
        // Storage unavailable or quota exceeded
      }
    }
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  }
}

export function removeStoredUser(): void {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(AUTH_USER_KEY);
  }
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.removeItem(AUTH_USER_KEY);
  }
}

/**
 * Atomically clears JWT tokens, cached user identity, and all legacy auth/dev keys
 * from both localStorage and sessionStorage so expired or logged-out sessions can
 * never be resurrected.
 */
export function clearAuthStorage(): void {
  removeStoredToken();
  removeStoredUser();

  for (const key of LEGACY_STORAGE_KEYS) {
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignored
      }
    }
    if (typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.removeItem(key);
      } catch {
        // Ignored
      }
    }
  }
}

export interface ApiErrorMeta {
  isNetworkError?: boolean;
  isTimeout?: boolean;
}

/**
 * Custom API Error containing normalized HTTP status, server error message,
 * optional validation errors, network/timeout flags, and mandatory password-change detection.
 */
export class ApiError extends Error {
  public status: number;
  public statusCode: number;
  public data?: unknown;
  public errors?: string[];
  public isNetworkError: boolean;
  public isTimeout: boolean;
  public requiresPasswordChange: boolean;

  constructor(
    status: number,
    message: string,
    data?: unknown,
    meta: ApiErrorMeta = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.statusCode = status;
    this.data = data;
    this.isNetworkError = Boolean(meta.isNetworkError);
    this.isTimeout = Boolean(meta.isTimeout);

    if (
      data &&
      typeof data === "object" &&
      "errors" in data &&
      Array.isArray((data as { errors?: unknown }).errors)
    ) {
      this.errors = (data as { errors: unknown[] }).errors
        .map((item) => String(item).trim())
        .filter(Boolean);
    }

    this.requiresPasswordChange =
      status === 403 &&
      message.toLowerCase().includes("must change your password");
  }
}

export interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  skipSanitize?: boolean;
  timeoutMs?: number;
}

const PASSWORD_SKIP_KEYS = [
  "password",
  "currentPassword",
  "newPassword",
  "confirmPassword",
];

function serializeSafeBody(
  body: unknown,
  skipSanitize?: boolean,
): BodyInit | undefined {
  if (body === undefined || body === null) return undefined;
  if (
    typeof FormData !== "undefined" &&
    body instanceof FormData
  ) {
    return body;
  }
  if (typeof body === "string") {
    return body;
  }
  if (typeof body === "object" && !Array.isArray(body) && !skipSanitize) {
    const sanitized = sanitizeObjectPayload(body as Record<string, unknown>, {
      skipKeys: PASSWORD_SKIP_KEYS,
    });
    return JSON.stringify(sanitized);
  }
  return JSON.stringify(body);
}

function getFallbackStatusMessage(status: number, statusText: string): string {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "The requested resource was not found.";
  if (status === 409) return "This action conflicts with existing data.";
  if (status === 400 || status === 422) return "Please check the submitted information and try again.";
  if (status >= 500) return "A server error occurred. Please try again in a moment.";
  return `Request failed with status ${status}${statusText ? ` (${statusText})` : ""}.`;
}

/**
 * Executes an HTTP fetch request against the Madrassa MIS backend with timeout,
 * offline resilience, automatic payload sanitization, and normalized ApiError handling.
 */
async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${cleanEndpoint}`;

  const {
    skipAuth,
    skipSanitize,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal: externalSignal,
    ...fetchOptions
  } = options;
  void skipSanitize;

  const headers = new Headers(fetchOptions.headers || {});

  const isFormData =
    typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  if (fetchOptions.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = getStoredToken();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const controller = new AbortController();
  let timedOut = false;
  const timerId =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      if (timerId) clearTimeout(timerId);
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
    });
  } catch (err: unknown) {
    if (timedOut) {
      throw new ApiError(
        0,
        "The server took too long to respond. Please check your connection and try again.",
        undefined,
        { isNetworkError: true, isTimeout: true },
      );
    }
    if (externalSignal?.aborted) {
      throw err;
    }
    throw new ApiError(
      0,
      "Unable to reach the server. Please verify the backend is running and check your connection.",
      undefined,
      { isNetworkError: true },
    );
  } finally {
    if (timerId) clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }

  let data: Record<string, unknown> | null = null;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    let errorMessage = getFallbackStatusMessage(response.status, response.statusText);
    if (response.status < 500 && data && typeof data === "object") {
      const msg = data.message || data.error;
      if (typeof msg === "string" && msg.trim()) {
        errorMessage = msg.trim();
      }
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        const firstDetail = String(data.errors[0]).trim();
        if (firstDetail && !errorMessage.includes(firstDetail)) {
          errorMessage = `${errorMessage}: ${firstDetail}`;
        }
      }
    }

    // Purge auth storage and notify AuthContext on 401 (except credential-verification
    // endpoints like /auth/change-password where 401 means wrong current password).
    const isCredentialCheck =
      endpoint.includes("/auth/change-password") || endpoint.includes("/auth/login");
    if (response.status === 401 && !skipAuth && !isCredentialCheck) {
      clearAuthStorage();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
      }
    }

    throw new ApiError(response.status, errorMessage, data);
  }

  return data as T;
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: "POST",
      body: serializeSafeBody(body, options?.skipSanitize),
    }),

  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: serializeSafeBody(body, options?.skipSanitize),
    }),

  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: serializeSafeBody(body, options?.skipSanitize),
    }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
};

export default apiClient;
