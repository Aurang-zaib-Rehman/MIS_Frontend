/**
 * Admin User Account Access Control Service
 * Madrassa Management Information System (MIS)
 *
 * Strictly typed API wrappers for `/api/users`:
 * - Activate / deactivate login accounts
 * - Reset password with one-time temporary password
 */

import { apiClient } from "@/services/apiClient";

export interface SetUserActiveResult {
  userId: number;
  username: string;
  role: string;
  isActive: boolean;
}

export interface ResetPasswordResult {
  userId: number;
  username: string;
  role: string;
  tempPassword: string;
}

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
}

export async function setUserActive(
  userId: number,
  isActive: boolean,
): Promise<{ data: SetUserActiveResult; message: string }> {
  const res = await apiClient.patch<RawResponse<SetUserActiveResult>>(
    `/api/users/${userId}/active`,
    { isActive },
  );
  return {
    data: res.data,
    message:
      res.message ?? (isActive ? "Account activated." : "Account deactivated."),
  };
}

export async function resetUserPassword(
  userId: number,
): Promise<{ data: ResetPasswordResult; message: string }> {
  const res = await apiClient.post<RawResponse<ResetPasswordResult>>(
    `/api/users/${userId}/reset-password`,
  );
  return {
    data: res.data,
    message:
      res.message ??
      "Password reset. Give the temporary password to the user.",
  };
}
