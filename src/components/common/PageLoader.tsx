import React from "react";

interface PageLoaderProps {
  label?: string;
}

const PageLoader: React.FC<PageLoaderProps> = ({ label = "Loading page..." }) => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[45vh] flex-col items-center justify-center gap-3 p-6"
  >
    <div className="h-9 w-9 animate-spin rounded-full border-3 border-brand-500/20 border-t-brand-500" />
    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
  </div>
);

export default PageLoader;
