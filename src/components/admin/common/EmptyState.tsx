import React from "react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 px-4 py-10 text-center dark:border-gray-800">
    {icon && <div className="mb-3 text-gray-400">{icon}</div>}
    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
      {title}
    </p>
    {description && (
      <p className="mt-1 max-w-sm text-xs text-gray-500 dark:text-gray-400">
        {description}
      </p>
    )}
  </div>
);

export default EmptyState;
