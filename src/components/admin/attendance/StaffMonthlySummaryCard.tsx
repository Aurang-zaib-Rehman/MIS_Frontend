import React, { useEffect, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Alert from "@/components/ui/alert/Alert";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/common";
import { CalenderIcon } from "@/icons";
import {
  getApiErrorMessage,
  getLocalYearMonth,
  getStaffAttendanceSummary,
  type PaginationMeta,
  type StaffAttendanceSummaryRow,
} from "@/services/admin";

interface StaffMonthlySummaryCardProps {
  refreshSignal: number;
}

const StaffMonthlySummaryCard: React.FC<StaffMonthlySummaryCardProps> = ({
  refreshSignal,
}) => {
  const [month, setMonth] = useState(() => getLocalYearMonth());
  const [rows, setRows] = useState<StaffAttendanceSummaryRow[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1, limit: 15, total: 0, totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await getStaffAttendanceSummary({ month, page, limit: 15 });
        if (active) {
          setRows(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) setError(getApiErrorMessage(err, "Failed to load monthly summary."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [month, page, refreshSignal]);

  const columns: AdminTableColumn<StaffAttendanceSummaryRow>[] = [
    {
      key: "staff",
      header: "Staff",
      render: (r) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{r.fullName}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{r.designation}</div>
        </div>
      ),
    },
    {
      key: "present",
      header: "Present",
      render: (r) => <Badge size="sm" color="success">{r.present}</Badge>,
    },
    {
      key: "late",
      header: "Late",
      render: (r) => <Badge size="sm" color="warning">{r.late}</Badge>,
    },
    {
      key: "absent",
      header: "Absent",
      render: (r) => <Badge size="sm" color="error">{r.absent}</Badge>,
    },
    {
      key: "leave",
      header: "Leave",
      render: (r) => <Badge size="sm" color="info">{r.leave}</Badge>,
    },
    {
      key: "total",
      header: "Marked Days",
      align: "end",
      render: (r) => <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{r.markedDays}</span>,
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.02]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
          Monthly Summary
        </h4>
        <input
          type="month"
          aria-label="Select month"
          value={month}
          onChange={(e) => {
            setMonth(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
        />
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}

      <AdminDataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.staffId}
        isLoading={isLoading}
        loadingText="Loading summary..."
        emptyIcon={<CalenderIcon className="size-8" />}
        emptyTitle="No staff attendance records"
        pagination={pagination}
        onPageChange={setPage}
        itemLabel="staff"
      />
    </div>
  );
};

export default StaffMonthlySummaryCard;
