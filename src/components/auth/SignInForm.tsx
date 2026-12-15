import Checkbox from "@/components/form/input/Checkbox";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { ChevronLeftIcon, InfoIcon } from "@/icons";
import { MotionFadeIn } from "@/components/public/Motion";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/context/AuthContext";
import {
  getDefaultRouteForRole,
  isRouteAuthorizedForRole,
} from "@/config/permissions";
import { validateAndSanitizeField } from "@/utils/security";

export default function SignInForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, isAuthenticated, isLoading, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already authenticated (after live session verification), redirect safely
  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && currentUser) {
      if (currentUser.mustChangePassword) {
        navigate("/change-password", { replace: true });
        return;
      }
      const requestedPath = (
        location.state as { from?: { pathname?: string } } | null
      )?.from?.pathname;
      const destination =
        requestedPath &&
        requestedPath !== "/signin" &&
        isRouteAuthorizedForRole(currentUser.role, requestedPath)
          ? requestedPath
          : getDefaultRouteForRole(currentUser.role);
      navigate(destination, { replace: true });
    }
  }, [isLoading, isAuthenticated, currentUser, navigate, location.state]);

  // Form submission connected to POST /api/auth/login ({ email, password })
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailCheck = validateAndSanitizeField(email, {
      preset: "email",
      required: true,
      label: "Email Address",
    });

    if (!emailCheck.valid) {
      setEmailError(emailCheck.error);
      setErrorMessage(emailCheck.error ?? "Please enter a valid email address.");
      return;
    }

    const passCheck = validateAndSanitizeField(password, {
      preset: "password",
      required: true,
      minLength: 1, // Allow legacy/temporary passwords during sign-in; strong policy enforced on change-password
      label: "Password",
    });

    if (!passCheck.valid) {
      setPasswordError(passCheck.error);
      setErrorMessage(passCheck.error ?? "Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await login({
        email: String(emailCheck.sanitized),
        password: String(passCheck.sanitized),
        rememberMe: keepLoggedIn,
      });

      if (response.success && response.session) {
        if (response.session.mustChangePassword) {
          setSuccessMessage(
            "Sign-in verified. Redirecting you to set a new password...",
          );
          setTimeout(() => {
            navigate("/change-password", { replace: true });
          }, 200);
          return;
        }

        setSuccessMessage(
          `Welcome back, ${response.session.name}! Redirecting...`,
        );
        const requestedPath = (
          location.state as { from?: { pathname?: string } } | null
        )?.from?.pathname;
        const destination =
          requestedPath &&
          requestedPath !== "/signin" &&
          isRouteAuthorizedForRole(response.session.role, requestedPath)
            ? requestedPath
            : getDefaultRouteForRole(response.session.role);

        setTimeout(() => {
          navigate(destination, { replace: true });
        }, 200);
      } else {
        setErrorMessage(
          response.error ||
            "Authentication failed. Please check your email and password.",
        );
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-md pt-8">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5 rtl:rotate-180" />
          Back to website
        </Link>
      </div>

      <MotionFadeIn
        direction="left"
        duration={0.4}
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6"
      >
        <div>
          <div className="mb-5 sm:mb-6">
            <h1 className="mb-1 text-title-sm font-semibold text-gray-800 sm:text-title-md dark:text-white/90">
              Sign In to Madrassa MIS
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter the email address and password issued by the Madrassa
              administration.
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-4">
              <Alert
                variant="error"
                title="Sign In Error"
                message={errorMessage}
              />
            </div>
          )}

          {successMessage && (
            <div className="mb-4">
              <Alert
                variant="success"
                title="Access Granted"
                message={successMessage}
              />
            </div>
          )}

          {/* Common Email + Password Login Form for All Roles */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              <SecureInput
                label="Email Address"
                preset="email"
                required
                value={email}
                onValueChange={(val, check) => {
                  setEmail(val);
                  if (emailError && check.valid) setEmailError(undefined);
                  if (errorMessage) setErrorMessage(null);
                }}
                error={emailError}
                placeholder="Enter your email (e.g. admin@madrassa.edu.pk)"
                autoComplete="email"
                disabled={isSubmitting}
              />

              <SecureInput
                label="Password"
                preset="password"
                minLength={1}
                required
                value={password}
                onValueChange={(val, check) => {
                  setPassword(val);
                  if (passwordError && check.valid) setPasswordError(undefined);
                  if (errorMessage) setErrorMessage(null);
                }}
                error={passwordError}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={isSubmitting}
              />

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={keepLoggedIn}
                    onChange={setKeepLoggedIn}
                  />
                  <span className="block text-theme-sm font-normal text-gray-700 dark:text-gray-400">
                    Keep me logged in
                  </span>
                </div>
              </div>

              <div>
                <Button
                  type="submit"
                  className="w-full"
                  size="sm"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Authenticating..." : "Sign in"}
                </Button>
              </div>
            </div>
          </form>

          {/* Admin-Managed Accounts & Password Reset Notice */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-theme-xs text-gray-600 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400">
            <div className="flex items-start gap-2">
              <InfoIcon className="mt-0.5 size-4 shrink-0 text-brand-500" />
              <p className="leading-relaxed">
                <strong>Need an account or forgot your password?</strong>{" "}
                Student and teacher accounts are provisioned directly by the
                Madrassa Admin Office. Please contact the administration for new
                credentials or a password reset.
              </p>
            </div>
          </div>
        </div>
      </MotionFadeIn>
    </div>
  );
}
