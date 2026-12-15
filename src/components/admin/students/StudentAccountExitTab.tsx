import React, { useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import type { OneTimeCredentialsData } from "@/components/admin/common";
import { KeyIcon, LockIcon, UserCircleIcon } from "@/icons";
import {
  createStudentAccount,
  getApiErrorMessage,
  resetUserPassword,
  setUserActive,
  type StudentRecord,
} from "@/services/admin";
import StudentExitSection from "./StudentExitSection";

interface StudentAccountExitTabProps {
  student: StudentRecord;
  onRefreshStudent: (message: string) => Promise<void>;
  onShowCredentials: (creds: OneTimeCredentialsData) => void;
}

const StudentAccountExitTab: React.FC<StudentAccountExitTabProps> = ({
  student,
  onRefreshStudent,
  onShowCredentials,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const acc = student.account;

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailCheck = validateAndSanitizeField(email, {
      preset: "email",
      required: true,
      label: "Login Email",
    });
    if (!emailCheck.valid) return setError(emailCheck.error ?? "Invalid email.");

    const pwCheck = validateAndSanitizeField(password, {
      preset: "password",
      required: true,
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/,
      patternMessage:
        "Login Password must be at least 8 characters with uppercase, lowercase, and a number.",
      label: "Login Password",
    });
    if (!pwCheck.valid) return setError(pwCheck.error ?? "Invalid password.");

    setBusy(true);
    try {
      const res = await createStudentAccount(student.id, {
        email: String(emailCheck.sanitized).toLowerCase(),
        password: String(pwCheck.sanitized),
      });
      if (res.account.tempPassword) {
        onShowCredentials({
          title: "Student Account Created",
          fullName: student.fullName,
          role: res.account.role,
          email: res.account.email,
          username: res.account.username,
          tempPassword: res.account.tempPassword,
        });
      }
      await onRefreshStudent(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to create login."));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async () => {
    if (!acc) return;
    setError(null);
    setBusy(true);
    try {
      const res = await setUserActive(acc.userId, !acc.isActive);
      await onRefreshStudent(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to update login status."));
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    if (!acc) return;
    setError(null);
    setBusy(true);
    try {
      const res = await resetUserPassword(acc.userId);
      onShowCredentials({
        title: "Student Password Reset",
        fullName: student.fullName,
        role: res.data.role,
        email: acc.email,
        username: res.data.username,
        tempPassword: res.data.tempPassword,
      });
      await onRefreshStudent(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to reset password."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && <Alert variant="error" title="Error" message={error} />}

      <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <h5 className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Portal Login Account
        </h5>

        {acc ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-3.5 dark:bg-gray-800/50">
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">{acc.email}</p>
                <p className="font-mono text-xs text-gray-500 dark:text-gray-400">@{acc.username}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge size="sm" color={acc.isActive ? "success" : "error"}>
                  {acc.isActive ? "Active" : "Disabled"}
                </Badge>
                {acc.mustChangePassword && (
                  <Badge size="sm" color="warning">Password Reset Pending</Badge>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button type="button" size="sm" variant="outline" disabled={busy} startIcon={<LockIcon className="size-4" />} onClick={handleToggleActive}>
                {acc.isActive ? "Disable Login" : "Enable Login"}
              </Button>
              <Button type="button" size="sm" variant="outline" disabled={busy} startIcon={<KeyIcon className="size-4" />} onClick={handleResetPassword}>
                Reset Password
              </Button>
            </div>
          </div>
        ) : student.status === "Active" ? (
          <form onSubmit={handleCreateAccount} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SecureInput label="Login Email" preset="email" required value={email} onValueChange={setEmail} placeholder="student@madrassa.edu.pk" disabled={busy} />
              <SecureInput label="Login Password" preset="password" required value={password} onValueChange={setPassword} hint="Min 8 chars with uppercase, lowercase, and a number" placeholder="Enter initial password" disabled={busy} />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={busy} startIcon={<UserCircleIcon className="size-4" />}>
                {busy ? "Creating..." : "Create Login"}
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Only Active students can receive a portal login.
          </p>
        )}
      </div>

      <StudentExitSection student={student} onExitSaved={onRefreshStudent} />
    </div>
  );
};

export default StudentAccountExitTab;
