/**
 * Authentication Service
 * Madrassa Management Information System (MIS)
 *
 * Production authentication service wired directly to the 38-table Express backend:
 * - POST /api/auth/login           (email + password -> JWT & user profile)
 * - GET  /api/auth/me              (JWT session validation & fresh profile)
 * - POST /api/auth/change-password (mandatory & voluntary password updates)
 *
 * Security & architecture guarantees:
 * - Strict fail-closed role parsing (unrecognized roles clear auth storage)
 * - Zero dev/mock session fallbacks (no sessionStorage role spoofing or resurrection)
 * - Zero hardcoded mock profile injection into live user sessions
 * - Validates cached storage defensively against corruption
 * - Honors "Keep me logged in" (localStorage vs. sessionStorage)
 */

import type {
  AuthSession,
  BackendChangePasswordResponse,
  BackendLoginResponse,
  BackendMeResponse,
  BackendUser,
  LoginCredentials,
  Role,
} from "@/types/auth";
import {
  ApiError,
  apiClient,
  clearAuthStorage,
  getStoredToken,
  getStoredUser,
  isPersistentSession,
  setStoredToken,
  setStoredUser,
  type CachedAuthUser,
} from "./apiClient";

const VALID_ROLES: readonly Role[] = ["ADMIN", "TEACHER", "STUDENT"];

/**
 * Strictly parses a role value into a valid frontend Role.
 * Fails closed (returns null) if missing or unrecognized.
 */
function parseStrictRole(rawRole: unknown): Role | null {
  if (typeof rawRole !== "string") return null;
  const normalized = rawRole.trim().toUpperCase() as Role;
  return VALID_ROLES.includes(normalized) ? normalized : null;
}

interface RawSessionUserInput {
  id?: number | string | null;
  userId?: number | string | null;
  username?: unknown;
  fullName?: unknown;
  email?: unknown;
  role?: unknown;
  staffId?: unknown;
  studentId?: unknown;
  mustChangePassword?: unknown;
  lastLoginAt?: unknown;
  profilePicture?: unknown;
}

/**
 * Single canonical session builder used across login, validation, password change,
 * and startup cache hydration. Returns null if required fields are missing or invalid.
 */
function buildAuthSession(
  rawUser: RawSessionUserInput | null | undefined,
  token: string,
): AuthSession | null {
  if (!rawUser || typeof rawUser !== "object") return null;

  const role = parseStrictRole(rawUser.role);
  if (!role) return null;

  const rawId = rawUser.id ?? rawUser.userId;
  const userId =
    typeof rawId === "number" && Number.isFinite(rawId)
      ? String(rawId)
      : typeof rawId === "string"
        ? rawId.trim()
        : "";

  const username =
    typeof rawUser.username === "string" ? rawUser.username.trim() : "";

  if (!userId || !username) return null;

  const fullName =
    typeof rawUser.fullName === "string" && rawUser.fullName.trim().length > 0
      ? rawUser.fullName.trim()
      : null;

  const email =
    typeof rawUser.email === "string" && rawUser.email.trim().length > 0
      ? rawUser.email.trim().toLowerCase()
      : undefined;

  const staffId =
    typeof rawUser.staffId === "number" && Number.isFinite(rawUser.staffId)
      ? rawUser.staffId
      : null;

  const studentId =
    typeof rawUser.studentId === "number" && Number.isFinite(rawUser.studentId)
      ? rawUser.studentId
      : null;

  const lastLoginAt =
    typeof rawUser.lastLoginAt === "string" &&
    rawUser.lastLoginAt.trim().length > 0
      ? rawUser.lastLoginAt
      : null;

  const profilePicture =
    typeof rawUser.profilePicture === "string" &&
    rawUser.profilePicture.trim().length > 0
      ? rawUser.profilePicture.trim()
      : null;

  return {
    userId,
    username,
    name: fullName ?? username,
    fullName,
    email,
    role,
    staffId,
    studentId,
    mustChangePassword: Boolean(rawUser.mustChangePassword),
    lastLoginAt,
    profilePicture,
    avatar:
      profilePicture ??
      (role === "ADMIN"
        ? "/images/user/muhtamim.jpeg"
        : "/images/user/user-01.jpg"),
    loginTimestamp: Date.now(),
    token,
  };
}

/**
 * Single canonical storage persistence helper for both JWT token and cached user identity.
 */
function persistAuthSession(session: AuthSession, rememberMe: boolean): void {
  if (session.token) {
    setStoredToken(session.token, rememberMe);
  }

  const cached: CachedAuthUser = {
    userId: session.userId,
    username: session.username,
    fullName: session.fullName ?? null,
    email: session.email ?? null,
    role: session.role,
    staffId: session.staffId ?? null,
    studentId: session.studentId ?? null,
    mustChangePassword: Boolean(session.mustChangePassword),
    lastLoginAt: session.lastLoginAt ?? null,
    profilePicture: session.profilePicture ?? null,
  };

  setStoredUser(cached, rememberMe);
}

export class AuthService {
  /**
   * Authenticates against the live backend via POST /api/auth/login.
   * Sends { email, password } and honors rememberMe storage preference.
   */
  public static async login(credentials: LoginCredentials): Promise<AuthSession> {
    clearAuthStorage();

    const email = (credentials.email || "").trim().toLowerCase();
    const password = credentials.password;
    const rememberMe = credentials.rememberMe ?? true;

    if (!email || !password) {
      throw new Error("Email address and password are required.");
    }

    const response = await apiClient.post<BackendLoginResponse>(
      "/api/auth/login",
      { email, password },
      { skipAuth: true },
    );

    if (!response || !response.token || !response.user) {
      this.clearSession();
      throw new Error("Invalid response received from authentication server.");
    }

    const session = buildAuthSession(response.user, response.token);
    if (!session) {
      this.clearSession();
      throw new Error(
        "Unrecognized user role or invalid identity returned by the server. Please contact the administrator.",
      );
    }

    persistAuthSession(session, rememberMe);
    return session;
  }

  /**
   * Changes the authenticated user's password via POST /api/auth/change-password.
   * Immediately updates cached mustChangePassword=false before refreshing from /api/auth/me
   * so transient network errors can never trap the user on /change-password.
   */
  public static async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string; session: AuthSession | null }> {
    const response = await apiClient.post<BackendChangePasswordResponse>(
      "/api/auth/change-password",
      { currentPassword, newPassword },
    );

    const existing = this.getCurrentSession();
    const optimisticSession: AuthSession | null = existing
      ? { ...existing, mustChangePassword: false }
      : null;

    if (optimisticSession) {
      persistAuthSession(optimisticSession, isPersistentSession());
    }

    const refreshed = await this.validateSession();
    return {
      message: response?.message || "Password changed successfully.",
      session: refreshed ?? optimisticSession,
    };
  }

  /**
   * Updates the authenticated user's profile picture via PATCH /api/auth/profile-picture.
   */
  public static async updateProfilePicture(
    profilePicture: string | null,
  ): Promise<{ message: string; session: AuthSession | null }> {
    const token = getStoredToken();
    const response = await apiClient.patch<BackendMeResponse>(
      "/api/auth/profile-picture",
      { profilePicture },
      { skipSanitize: true },
    );

    const updated =
      token && response?.user
        ? buildAuthSession(response.user, token)
        : null;

    if (updated) {
      persistAuthSession(updated, isPersistentSession());
    }

    return {
      message: response?.message || "Profile photo updated.",
      session: updated,
    };
  }

  /**
   * Validates the active JWT token against GET /api/auth/me and refreshes user identity.
   * Returns null immediately if no JWT token is present (never falls back to mock sessions).
   */
  public static async validateSession(options?: {
    throwOnTransientError?: boolean;
  }): Promise<AuthSession | null> {
    const token = getStoredToken();
    if (!token) {
      this.clearSession();
      return null;
    }

    try {
      const response = await apiClient.get<BackendMeResponse>("/api/auth/me");
      const user: BackendUser | undefined = response?.user;
      const session = buildAuthSession(user, token);

      if (!session) {
        this.clearSession();
        return null;
      }

      persistAuthSession(session, isPersistentSession());
      return session;
    } catch (error: unknown) {
      const errStatus = error instanceof ApiError ? error.status : null;
      const errMsg = error instanceof Error ? error.message : String(error);
      console.warn(
        "[AuthService] Token validation failed against backend:",
        errMsg,
      );

      // Terminate session immediately on 401 (invalid, expired, or deactivated account)
      if (errStatus === 401) {
        this.clearSession();
        return null;
      }

      // Fail-closed callers (AuthContext startup/retry) handle transient outages explicitly
      if (options?.throwOnTransientError) {
        throw error;
      }

      // Non-strict callers (e.g., post-changePassword) fall back to cached session if valid
      const cachedSession = this.getCurrentSession();
      if (!cachedSession) {
        this.clearSession();
        return null;
      }

      return cachedSession;
    }
  }

  /**
   * Synchronously hydrates the current session from validated local/session storage.
   * Requires BOTH a stored JWT token and a structurally valid cached user object.
   * Clears storage and returns null if missing or corrupted.
   */
  public static getCurrentSession(): AuthSession | null {
    const token = getStoredToken();
    const cachedUser = getStoredUser();

    if (!token || !cachedUser) {
      return null;
    }

    const session = buildAuthSession(cachedUser, token);
    if (!session) {
      this.clearSession();
      return null;
    }

    return session;
  }

  /**
   * Terminates active session and clears all tokens, cached user info, and legacy keys.
   */
  public static async logout(): Promise<void> {
    this.clearSession();
  }

  /**
   * Clears all authentication tokens, cached user data, and legacy dev/session keys.
   */
  public static clearSession(): void {
    clearAuthStorage();
  }
}

export default AuthService;
