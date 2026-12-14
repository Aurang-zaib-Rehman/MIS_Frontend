import React, { useMemo, useState } from "react";
import { CalenderIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Label from "@/components/form/Label";
import {
  AdminDataTable,
  ApiErrorAlert,
  ATTENDANCE_STATUS_BADGE,
  PrintableReportLayout,
  type AdminTableColumn,
  type ReportMetadataItem,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import {
  formatDisplayDate,
  formatMonthLabel,
  getLocalYearMonth,
} from "@/services/admin";
import {
  getTeacherOwnAttendance,
  type TeacherOwnAttendanceDay,
} from "@/services/teacher";

const TeacherOwnAttendanceTab: React.FC = () => {
  const [month, setMonth] = useState(() => getLocalYearMonth());

  const { data, loading, error, reload } = useAsyncQuery(
    () => getTeacherOwnAttendance(month || undefined),
    [month],
  );

  const metadata = useMemo<ReportMetadataItem[]>(() => {
    const items: ReportMetadataItem[] = [];
    if (data?.month) items.push({ label: "Month", value: formatMonthLabel(data.month) });
    if (data) items.push({ label: "Days Recorded", value: String(data.data.length) });
    return items;
  }, [data]);

  const columns: AdminTableColumn<TeacherOwnAttendanceDay>[] = [
    {
      key: "date",
      header: "Date",
      render: (row) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {formatDisplayDate(row.date)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={ATTENDANCE_STATUS_BADGE[row.status]} size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      key: "checkIn",
      header: "Check-In",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.checkIn ?? "-"}</span>
      ),
    },
    {
      key: "checkOut",
      header: "Check-Out",
      align: "end",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.checkOut ?? "-"}</span>
      ),
    },
  ];

  const counts = data?.counts ?? { present: 0, late: 0, absent: 0, leave: 0 };

  return (
    <div className="space-y-4">
      <ApiErrorAlert error={error} title="Unable to load attendance" onRetry={reload} />

      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
        <div className="w-full sm:w-56">
          <Label htmlFor="teacher-own-att-month">Select Month</Label>
          <input
            id="teacher-own-att-month"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
          />
        </div>
      </div>

      <PrintableReportLayout
        title="Monthly Staff Attendance Log"
        subtitle="Personal attendance counts and daily check-in history."
        metadata={metadata}
      >
        <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400">Present</p>
            <p className="mt-1 text-xl font-semibold text-success-600 dark:text-success-400">
              {counts.present}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400">Late</p>
            <p className="mt-1 text-xl font-semibold text-warning-600 dark:text-warning-400">
              {counts.late}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400">Absent</p>
            <p className="mt-1 text-xl font-semibold text-error-600 dark:text-error-400">
              {counts.absent}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400">Leave</p>
            <p className="mt-1 text-xl font-semibold text-blue-light-600 dark:text-blue-light-400">
              {counts.leave}
            </p>
          </div>
        </div>

        <AdminDataTable
          columns={columns}
          rows={data?.data ?? []}
          rowKey={(row) => row.date}
          isLoading={loading}
          loadingText="Loading attendance log..."
          emptyIcon={<CalenderIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No attendance records"
          emptyDescription="No attendance entries found for the selected month."
        />
      </PrintableReportLayout>
    </div>
  );
};

export default TeacherOwnAttendanceTab;
