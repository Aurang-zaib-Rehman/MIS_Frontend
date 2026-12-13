import React from "react";
import Button from "@/components/ui/button/Button";
import type { PaginationMeta } from "@/services/admin";

interface PaginationBarProps {
  pagination: PaginationMeta;
  onPageChange: (nextPage: number) => void;
  isLoading?: boolean;
  itemLabel?: string;
}

const PaginationBar: React.FC<PaginationBarProps> = ({
  pagination,
  onPageChange,
  isLoading = false,
  itemLabel = "items",
}) => {
  if (pagination.totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
        {itemLabel})
      </p>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={pagination.page <= 1 || isLoading}
          onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
          className="py-1.5! px-3! text-xs!"
        >
          Previous
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={pagination.page >= pagination.totalPages || isLoading}
          onClick={() =>
            onPageChange(Math.min(pagination.totalPages, pagination.page + 1))
          }
          className="py-1.5! px-3! text-xs!"
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default PaginationBar;
