/**
 * Protected Route & Role-Based Route Guard
 * Madrassa Management Information System (MIS)
 *
 * Enforces:
 * 1. Valid authenticated session (redirects to /signin otherwise)
 * 2. Mandatory password change enforcement (redirects to /change-password if mustChangePassword === true)
 * 3. Explicit role / permission guards and centralized ROUTE_ROLE_ACCESS matrix
 */

import React from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { AlertIcon } from "@/icons";
import Button from "@/components/ui/button/Button";
import { useAuth } from "@/context/AuthContext";
import type { Permission, Role } from "@/types/auth";
import { isRouteAuthorizedForRole } from "@/config/permissions";

interface ProtectedRouteProps {
  children?: React.ReactNode;
  requiredRoles?: Role | Role[];
  requiredPermission?: Permission;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles,
  requiredPermission,
}) => {
  const {
    currentUser,
    isAuthenticated,
    isLoading,
    sessionVerificationFailed,
    refreshSession,
    logout,
    hasRole,
    hasPermission,
  } = useAuth();
  const location = useLocation();

  // 1. Render loader while restoring/verifying session
  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Verifying Session Credentials...
          </p>
        </div>
      </div>
    );
  }

  // 1b. Fail closed when a token exists but live verification failed due to network/server error
  if (sessionVerificationFailed) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-theme-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-400">
            <AlertIcon className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white/95">
            Unable to Verify Session
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Could not reach the authentication server to verify your account. Check your connection and try again, or sign out.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" size="sm" onClick={() => void refreshSession()}>
              Retry Verification
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void logout()}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated: Redirect to /signin preserving requested URL
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  const normalizedPath = location.pathname.replace(/\/$/, "") || "/";

  // 3. Enforce mandatory first-login / post-reset password change
  if (
    currentUser.mustChangePassword &&
    normalizedPath !== "/change-password"
  ) {
    return <Navigate to="/change-password" replace />;
  }

  // 4. Explicit Required Roles Guard
  if (requiredRoles) {
    const hasAuthorizedRole = hasRole(requiredRoles);
    if (!hasAuthorizedRole) {
      return (
        <Navigate
          to="/unauthorized"
          state={{ attemptedPath: location.pathname }}
          replace
        />
      );
    }
  }

  // 5. Explicit Required Permission Guard
  if (requiredPermission) {
    const hasAuthorizedPermission = hasPermission(requiredPermission);
    if (!hasAuthorizedPermission) {
      return (
        <Navigate
          to="/unauthorized"
          state={{ attemptedPath: location.pathname }}
          replace
        />
      );
    }
  }

  // 6. Automatic Route Matrix Authorization Check
  const isAuthorized = isRouteAuthorizedForRole(
    currentUser.role,
    location.pathname,
  );
  if (!isAuthorized) {
    return (
      <Navigate
        to="/unauthorized"
        state={{ attemptedPath: location.pathname }}
        replace
      />
    );
  }

  // 7. Authorized: Render child routes or outlet
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
