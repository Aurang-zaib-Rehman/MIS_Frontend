import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/utils";
import type { PaginationMeta } from "@/services/admin";
import EmptyState from "./EmptyState";
import PaginationBar from "./PaginationBar";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  align?: "start" | "end";
  className?: string;
  headerClassName?: string;
  render: (row: T) => React.ReactNode;
}

interface AdminDataTableProps<T> {
  columns: AdminTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  isLoading?: boolean;
  loadingText?: string;
  emptyIcon?: React.ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  itemLabel?: string;
}

function AdminDataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading = false,
  loadingText = "Loading records...",
  emptyIcon,
  emptyTitle,
  emptyDescription,
  pagination,
  onPageChange,
  itemLabel,
}: AdminDataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
        {loadingText}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  isHeader
                  className={cn(
                    "px-4 py-3 text-theme-xs font-medium uppercase text-gray-500 dark:text-gray-400",
                    col.align === "end" ? "text-end" : "text-start",
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.map((row) => (
              <TableRow
                key={rowKey(row)}
                className="hover:bg-gray-50/70 dark:hover:bg-white/[0.02]"
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    className={cn(
                      "px-4 py-3.5",
                      col.align === "end" && "text-end",
                      col.className,
                    )}
                  >
                    {col.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pagination && onPageChange && (
        <PaginationBar
          pagination={pagination}
          onPageChange={onPageChange}
          isLoading={isLoading}
          itemLabel={itemLabel}
        />
      )}
    </div>
  );
}

export default AdminDataTable;
