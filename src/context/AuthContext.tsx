/**
 * Authentication Context & Provider
 * Madrassa Management Information System (MIS)
 *
 * Provides live backend JWT authentication state, mandatory password-change tracking,
 * role-based capability checks, session validation, and route protection support.
 */

import React, { createContext, useState, useCallback, useEffect } from "react";
import type {
  AuthContextType,
  AuthSession,
  LoginCredentials,
  Permission,
  Role,
} from "@/types/auth";
import { AuthService } from "@/services/authService";
import { AUTH_EXPIRED_EVENT } from "@/services/apiClient";
import {
  hasRolePermission,
  ROLE_DEFAULT_REDIRECTS,
} from "@/config/permissions";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Restore initial authenticated session synchronously from cache
  const [currentUser, setCurrentUser] = useState<AuthSession | null>(() => {
    try {
      return AuthService.getCurrentSession();
    } catch (err) {
      console.error("[AuthProvider] Error restoring session on startup:", err);
      return null;
    }
  });

  // Start in loading state if a token is present awaiting backend verification
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    try {
      const stored = AuthService.getCurrentSession();
      return Boolean(stored?.token);
    } catch {
      return false;
    }
  });
  const [sessionVerificationFailed, setSessionVerificationFailed] =
    useState<boolean>(false);

  const refreshSession = useCallback(async (): Promise<AuthSession | null> => {
    setIsLoading(true);
    try {
      const validated = await AuthService.validateSession({
        throwOnTransientError: true,
      });
      setCurrentUser(validated);
      setSessionVerificationFailed(false);
      return validated;
    } catch (error) {
      console.error("[AuthProvider] Failed to refresh session:", error);
      setCurrentUser(null);
      setSessionVerificationFailed(true);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sync logout immediately whenever apiClient receives an HTTP 401
  useEffect(() => {
    const handleAuthExpired = () => {
      setCurrentUser(null);
      setSessionVerificationFailed(false);
      setIsLoading(false);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    };
  }, []);

  // Validate JWT token with live backend (/api/auth/me) on application mount
  useEffect(() => {
    let isMounted = true;

    const verifyBackendSession = async () => {
      const stored = AuthService.getCurrentSession();
      if (!stored?.token) {
        if (isMounted) {
          setSessionVerificationFailed(false);
          setIsLoading(false);
        }
        return;
      }

      try {
        const validated = await AuthService.validateSession({
          throwOnTransientError: true,
        });
        if (isMounted) {
          setCurrentUser(validated);
          setSessionVerificationFailed(false);
        }
      } catch (error) {
        console.error(
          "[AuthProvider] Failed to validate token with backend:",
          error,
        );
        if (isMounted) {
          setCurrentUser(null);
          setSessionVerificationFailed(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    verifyBackendSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Live backend login handler (email + password + rememberMe)
  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const session = await AuthService.login(credentials);
      setCurrentUser(session);
      setSessionVerificationFailed(false);
      return { success: true, session };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Authentication failed.";
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Live backend password change handler (POST /api/auth/change-password)
  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      try {
        const { message, session } = await AuthService.changePassword(
          currentPassword,
          newPassword,
        );
        if (session) {
          setCurrentUser(session);
        } else {
          setCurrentUser((prev) =>
            prev ? { ...prev, mustChangePassword: false } : prev,
          );
        }
        return { success: true, message };
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to change password.";
        return { success: false, error: message };
      }
    },
    [],
  );

  // Profile picture update handler (PATCH /api/auth/profile-picture)
  const updateProfilePicture = useCallback(
    async (profilePicture: string | null) => {
      try {
        const { message, session } =
          await AuthService.updateProfilePicture(profilePicture);
        if (session) {
          setCurrentUser(session);
        }
        return { success: true, message };
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to update profile photo.";
        return { success: false, error: message };
      }
    },
    [],
  );

  // Logout handler
  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await AuthService.logout();
      setCurrentUser(null);
      setSessionVerificationFailed(false);
    } catch (error) {
      console.error("[AuthProvider] Error during logout:", error);
      AuthService.clearSession();
      setCurrentUser(null);
      setSessionVerificationFailed(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Role validation helper
  const hasRole = useCallback(
    (roles: Role | Role[]): boolean => {
      if (!currentUser) return false;
      const targetRoles = Array.isArray(roles) ? roles : [roles];
      return targetRoles.includes(currentUser.role);
    },
    [currentUser],
  );

  // Permission validation helper
  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      if (!currentUser) return false;
      return hasRolePermission(currentUser.role, permission);
    },
    [currentUser],
  );

  // Returns the default landing path for the specified or current role
  const getRoleDefaultPath = useCallback(
    (role?: Role): string => {
      const targetRole = role || currentUser?.role;
      if (!targetRole) return "/signin";
      return ROLE_DEFAULT_REDIRECTS[targetRole] || "/signin";
    },
    [currentUser],
  );

  const value: AuthContextType = {
    currentUser,
    isAuthenticated: Boolean(currentUser) && !sessionVerificationFailed,
    isLoading,
    sessionVerificationFailed,
    login,
    changePassword,
    updateProfilePicture,
    refreshSession,
    logout,
    hasRole,
    hasPermission,
    getRoleDefaultPath,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Re-export useAuth hook for backwards compatibility
// eslint-disable-next-line react-refresh/only-export-components
export { useAuth } from "@/hooks/useAuth";

export default AuthContext;
