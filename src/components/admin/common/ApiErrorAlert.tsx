import React from "react";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { ApiError } from "@/services/apiClient";
import { getApiErrorMessage } from "@/services/admin";

interface ApiErrorAlertProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

const ApiErrorAlert: React.FC<ApiErrorAlertProps> = ({
  error,
  title,
  onRetry,
  retryLabel = "Retry",
}) => {
  if (!error) return null;

  const isApiErr = error instanceof ApiError;
  const resolvedTitle =
    title ?? (isApiErr && error.isNetworkError ? "Connection Error" : "Request Error");
  const message =
    typeof error === "string"
      ? error
      : getApiErrorMessage(error, "Something went wrong. Please try again.");
  const details =
    isApiErr && error.errors && error.errors.length > 1 ? error.errors : [];

  return (
    <div className="space-y-2">
      <Alert variant="error" title={resolvedTitle} message={message} />

      {details.length > 0 && (
        <ul className="list-disc space-y-1 rounded-xl border border-error-200 bg-error-50/50 py-2.5 ps-8 pe-4 text-xs text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-300">
          {details.map((item, idx) => (
            <li key={`${idx}-${item}`}>{item}</li>
          ))}
        </ul>
      )}

      {onRetry && (
        <div className="flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ApiErrorAlert;
