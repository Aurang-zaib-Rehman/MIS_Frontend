import { Link } from "react-router";
import Alert from "@/components/ui/alert/Alert";
import { ChevronLeftIcon } from "@/icons";
import { MotionFadeIn } from "@/components/public/Motion";

/**
 * Legacy SignUpForm placeholder — Public self-registration is disabled
 * because the Madrassa Admin Office provisions all student and teacher accounts.
 */
export default function SignUpForm() {
  return (
    <div className="no-scrollbar flex w-full flex-1 flex-col overflow-y-auto px-4 pb-12 sm:px-6 sm:pb-16 lg:w-1/2 lg:px-8">
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-8">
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
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center"
      >
        <div className="space-y-5">
          <div>
            <h1 className="mb-1 text-title-sm font-semibold text-gray-800 sm:text-title-md dark:text-white/90">
              Admin-Managed Registration
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Self-service registration is not available. Accounts are created by
              the Madrassa administration upon in-person admission.
            </p>
          </div>

          <Alert
            variant="info"
            title="How to Get Portal Credentials"
            message="Please visit the Madrassa Administration Office after admission to receive your official username and temporary password."
          />

          <div className="pt-2">
            <Link
              to="/signin"
              className="flex w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-3 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600"
            >
              Go to Sign In
            </Link>
          </div>
        </div>
      </MotionFadeIn>
    </div>
  );
}
