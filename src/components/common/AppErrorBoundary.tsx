import React from "react";
import { AlertIcon } from "@/icons";
import Button from "@/components/ui/button/Button";

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected interface error occurred.",
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("[AppErrorBoundary] Unhandled render error:", error, info.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleGoDashboard = (): void => {
    window.location.assign("/dashboard");
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6 dark:bg-gray-900">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-theme-sm sm:p-8 dark:border-gray-800 dark:bg-gray-dark">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error-50 text-error-500 dark:bg-error-500/15">
            <AlertIcon className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white/95">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            An unexpected error interrupted this page. Your saved data is safe.
          </p>

          {this.state.errorMessage && (
            <p className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
              {this.state.errorMessage}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" size="sm" onClick={this.handleReload}>
              Reload Page
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={this.handleGoDashboard}
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

export default AppErrorBoundary;
