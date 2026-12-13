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
const LEGACY_STORAGE_KEYS = ["madrassa_dev_role", "madrassa_auth_session_v1"];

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

/**
 * Custom API Error containing HTTP status, server error message, optional validation errors,
 * and a helper flag when the backend enforces mandatory password change.
 */
export class ApiError extends Error {
  public status: number;
  public data?: unknown;
  public errors?: string[];
  public requiresPasswordChange: boolean;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;

    if (
      data &&
      typeof data === "object" &&
      "errors" in data &&
      Array.isArray((data as { errors?: unknown }).errors)
    ) {
      this.errors = (data as { errors: unknown[] }).errors.map(String);
    }

    this.requiresPasswordChange =
      status === 403 &&
      message.toLowerCase().includes("must change your password");
  }
}

export interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  skipSanitize?: boolean;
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

/**
 * Executes an HTTP fetch request against the Madrassa MIS backend.
 */
async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${cleanEndpoint}`;

  const { skipAuth, skipSanitize, ...fetchOptions } = options;
  void skipSanitize;

  const headers = new Headers(fetchOptions.headers || {});

  const isFormData =
    typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  // Default to application/json if sending a non-FormData body
  if (fetchOptions.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Attach Authorization Bearer token unless skipAuth is requested
  if (!skipAuth) {
    const token = getStoredToken();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
  });

  // Parse JSON response if present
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
    let errorMessage = `Request failed with status ${response.status} (${response.statusText})`;
    if (data && typeof data === "object") {
      const msg = data.message || data.error;
      if (typeof msg === "string" && msg.trim()) {
        errorMessage = msg;
      }
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        const firstDetail = String(data.errors[0]);
        if (firstDetail && !errorMessage.includes(firstDetail)) {
          errorMessage = `${errorMessage}: ${firstDetail}`;
        }
      }
    }

    // Only purge auth storage on 401 (invalid/expired token).
    // Preserve valid JWT session on 403 (e.g., "You must change your password first").
    if (response.status === 401 && !skipAuth) {
      clearAuthStorage();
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
