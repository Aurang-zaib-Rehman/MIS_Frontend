import React, { useMemo, useState } from "react";
import { CalenderIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  ApiErrorAlert,
  FormSelect,
  PrintableReportLayout,
  type AdminTableColumn,
  type ReportMetadataItem,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { DAY_OF_WEEK_OPTIONS } from "@/services/admin";
import { getStudentTimetable, type StudentTimetableSlot } from "@/services/student";

const DAY_OPTIONS = DAY_OF_WEEK_OPTIONS.map((d) => ({
  value: String(d.value),
  label: d.label,
}));

const StudentTimetableTab: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getStudentTimetable(), []);
  const [dayFilter, setDayFilter] = useState("");

  const filteredSlots = useMemo(() => {
    const slots = data?.data ?? [];
    if (!dayFilter) return slots;
    return slots.filter((slot) => String(slot.dayOfWeek) === dayFilter);
  }, [data, dayFilter]);

  const metadata = useMemo<ReportMetadataItem[]>(() => {
    const items: ReportMetadataItem[] = [];
    if (data?.darja) items.push({ label: "Darja", value: data.darja.name });
    if (data?.session) items.push({ label: "Session", value: data.session.name });
    items.push({
      label: "Day",
      value: dayFilter
        ? DAY_OPTIONS.find((d) => d.value === dayFilter)?.label ?? "All Days"
        : "All Days",
    });
    return items;
  }, [data, dayFilter]);

  const columns: AdminTableColumn<StudentTimetableSlot>[] = [
    {
      key: "day",
      header: "Day",
      render: (row) => (
        <Badge color="primary" size="sm">
          {row.dayName}
        </Badge>
      ),
    },
    {
      key: "period",
      header: "Period & Time",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            Period {row.periodNumber}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.startTime ?? "-"} to {row.endTime ?? "-"}
          </p>
        </div>
      ),
    },
    {
      key: "subject",
      header: "Subject",
      render: (row) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {row.subject.title}
        </span>
      ),
    },
    {
      key: "teacher",
      header: "Teacher",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {row.teacher.fullName}
        </span>
      ),
    },
    {
      key: "room",
      header: "Room",
      align: "end",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.room.name}</span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ApiErrorAlert error={error} title="Unable to load timetable" onRetry={reload} />

      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
        <div className="w-full sm:max-w-xs">
          <FormSelect
            label="Filter by Day"
            value={dayFilter}
            onChange={setDayFilter}
            options={DAY_OPTIONS}
            emptyOptionLabel="All Days (Monday to Sunday)"
          />
        </div>
      </div>

      <PrintableReportLayout
        title="Weekly Class Timetable"
        subtitle="Active weekly schedule for your Darja."
        metadata={metadata}
      >
        <div className="mt-4">
          <AdminDataTable
            columns={columns}
            rows={filteredSlots}
            rowKey={(row) => row.id}
            isLoading={loading}
            loadingText="Loading weekly timetable..."
            emptyIcon={<CalenderIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No timetable slots found"
            emptyDescription="No active classes match the selected day."
          />
        </div>
      </PrintableReportLayout>
    </div>
  );
};

export default StudentTimetableTab;
