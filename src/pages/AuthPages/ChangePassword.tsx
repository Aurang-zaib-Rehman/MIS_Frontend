import React, { useState } from "react";
import { useNavigate } from "react-router";
import PageMeta from "@/components/common/PageMeta";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { SecureInput } from "@/components/security";
import { LockIcon, LogoutIcon } from "@/icons";
import { MotionFadeIn } from "@/components/public/Motion";
import { useAuth } from "@/context/AuthContext";
import { validateAndSanitizeField } from "@/utils/security";
import AuthLayout from "./AuthPageLayout";

const STRONG_PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

export default function ChangePassword() {
  const navigate = useNavigate();
  const { currentUser, changePassword, logout, getRoleDefaultPath } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentErr, setCurrentErr] = useState<string | undefined>();
  const [newErr, setNewErr] = useState<string | undefined>();
  const [confirmErr, setConfirmErr] = useState<string | undefined>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isForced = Boolean(currentUser?.mustChangePassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentErr(undefined);
    setNewErr(undefined);
    setConfirmErr(undefined);

    const curCheck = validateAndSanitizeField(currentPassword, {
      preset: "password",
      required: true,
      minLength: 1,
      label: "Current password",
    });
    if (!curCheck.valid) {
      setCurrentErr(curCheck.error);
      setErrorMessage(curCheck.error ?? "Current password is required.");
      return;
    }

    const nextCheck = validateAndSanitizeField(newPassword, {
      preset: "password",
      required: true,
      minLength: 8,
      maxLength: 128,
      pattern: STRONG_PASSWORD_REGEX,
      patternMessage:
        "New password must be at least 8 characters and contain at least one letter and one number.",
      label: "New password",
    });
    if (!nextCheck.valid) {
      setNewErr(nextCheck.error);
      setErrorMessage(nextCheck.error ?? "Please enter a strong new password.");
      return;
    }

    if (newPassword === currentPassword) {
      const msg = "New password must be different from your current password.";
      setNewErr(msg);
      setErrorMessage(msg);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = "Confirm password does not match the new password.";
      setConfirmErr(msg);
      setErrorMessage(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.success) {
        setSuccessMessage(
          res.message || "Password updated successfully! Redirecting to your portal...",
        );
        const target = getRoleDefaultPath(currentUser?.role);
        setTimeout(() => {
          navigate(target, { replace: true });
        }, 600);
      } else {
        setErrorMessage(res.error || "Failed to update password.");
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "An unexpected error occurred.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/signin", { replace: true });
  };

  return (
    <>
      <PageMeta
        title="Change Password | Madrasa Uloom-e-Islamia Portal"
        description="Update your Madrassa MIS account password securely."
      />
      <AuthLayout image="/images/login.jfif">
        <div className="flex flex-1 flex-col px-4 sm:px-6 lg:w-1/2 lg:px-8">
          <div className="mx-auto flex w-full max-w-md items-center justify-between pt-8">
            {!isForced ? (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                &larr; Back
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-50 px-3 py-1 text-theme-xs font-semibold text-warning-700 dark:bg-warning-950/50 dark:text-warning-300">
                <LockIcon className="size-3.5" />
                Password Update Required
              </span>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-error-600 dark:text-gray-400 dark:hover:text-error-400"
            >
              <LogoutIcon className="size-4" />
              Sign Out
            </button>
          </div>

          <MotionFadeIn
            direction="left"
            duration={0.4}
            className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6"
          >
            <div>
              <div className="mb-5 sm:mb-6">
                <h1 className="mb-1 text-title-sm font-semibold text-gray-800 sm:text-title-md dark:text-white/90">
                  Change Your Password
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {isForced
                    ? `Signed in as "${currentUser?.username}". For security, you must replace your temporary password before accessing the portal.`
                    : `Update the password for "${currentUser?.username ?? "your account"}".`}
                </p>
              </div>

              {errorMessage && (
                <div className="mb-4">
                  <Alert
                    variant="error"
                    title="Password Change Failed"
                    message={errorMessage}
                  />
                </div>
              )}

              {successMessage && (
                <div className="mb-4">
                  <Alert
                    variant="success"
                    title="Password Updated"
                    message={successMessage}
                  />
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="space-y-4">
                  <SecureInput
                    label="Current Password"
                    preset="password"
                    minLength={1}
                    required
                    value={currentPassword}
                    onValueChange={(val) => {
                      setCurrentPassword(val);
                      if (currentErr) setCurrentErr(undefined);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    error={currentErr}
                    placeholder="Enter current or temporary password"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                  />

                  <SecureInput
                    label="New Password"
                    preset="password"
                    required
                    minLength={8}
                    maxLength={128}
                    pattern={STRONG_PASSWORD_REGEX}
                    patternMessage="Must be at least 8 characters with at least one letter and one number."
                    value={newPassword}
                    onValueChange={(val) => {
                      setNewPassword(val);
                      if (newErr) setNewErr(undefined);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    error={newErr}
                    hint="Minimum 8 characters, including at least 1 letter and 1 number."
                    placeholder="Create a strong new password"
                    autoComplete="new-password"
                    disabled={isSubmitting}
                  />

                  <SecureInput
                    label="Confirm New Password"
                    preset="password"
                    minLength={8}
                    maxLength={128}
                    required
                    value={confirmPassword}
                    onValueChange={(val) => {
                      setConfirmPassword(val);
                      if (confirmErr) setConfirmErr(undefined);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    error={confirmErr}
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    disabled={isSubmitting}
                  />

                  <div className="pt-2">
                    <Button
                      type="submit"
                      className="w-full"
                      size="sm"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Updating Password..." : "Update Password"}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </MotionFadeIn>
        </div>
      </AuthLayout>
    </>
  );
}
