import React, { useMemo, useState } from "react";
import { CalenderIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  ATTENDANCE_STATUS_BADGE,
  FormDateInput,
  FormSelect,
  PrintableReportLayout,
  type AdminTableColumn,
  type ReportMetadataItem,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatDisplayDate } from "@/services/admin";
import {
  getStudentAttendance,
  getStudentSubjects,
  type StudentAttendanceHistoryRow,
} from "@/services/student";
import StudentSubjectAttendanceTable from "@/components/student/attendance/StudentSubjectAttendanceTable";

const StudentAttendancePage: React.FC = () => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [courseId, setCourseId] = useState("");
  const [page, setPage] = useState(1);

  const subjectsQuery = useAsyncQuery(() => getStudentSubjects(), []);
  const { data, loading, error, reload } = useAsyncQuery(
    () =>
      getStudentAttendance({
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        courseId: courseId ? Number(courseId) : undefined,
        page,
        limit: 20,
      }),
    [fromDate, toDate, courseId, page],
  );

  const subjectOptions = useMemo(
    () =>
      (subjectsQuery.data?.data ?? []).map((s) => ({
        value: String(s.id),
        label: s.title,
      })),
    [subjectsQuery.data],
  );

  const metadata = useMemo<ReportMetadataItem[]>(() => {
    const items: ReportMetadataItem[] = [];
    if (data?.session) items.push({ label: "Session", value: data.session.name });
    if (fromDate || toDate) {
      items.push({
        label: "Period",
        value: `${fromDate ? formatDisplayDate(fromDate) : "Start"} to ${toDate ? formatDisplayDate(toDate) : "Today"}`,
      });
    }
    if (courseId) {
      const sub = subjectOptions.find((s) => s.value === courseId);
      if (sub) items.push({ label: "Subject", value: sub.label });
    }
    return items;
  }, [data, fromDate, toDate, courseId, subjectOptions]);

  const historyColumns: AdminTableColumn<StudentAttendanceHistoryRow>[] = [
    {
      key: "date",
      header: "Date & Time",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {formatDisplayDate(row.date)}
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
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={ATTENDANCE_STATUS_BADGE[row.status]} size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      key: "note",
      header: "Note",
      align: "end",
      render: (row) =>
        row.changedBySystem ? (
          <span className="text-xs text-warning-600 dark:text-warning-400">
            {row.reason ?? "Auto-converted by system"}
          </span>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  const overall = data?.data.overall;

  return (
    <>
      <PageMeta
        title="My Attendance | Madrassa MIS"
        description="Track subject-wise attendance and daily class attendance history."
      />
      <PageBreadcrumb pageTitle="My Attendance" />

      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load attendance" onRetry={reload} />

        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
          <div className="flex flex-wrap items-end gap-3">
            <FormDateInput
              label="From Date"
              value={fromDate}
              onChange={(val) => {
                setFromDate(val);
                setPage(1);
              }}
              containerClassName="w-44"
            />
            <FormDateInput
              label="To Date"
              value={toDate}
              onChange={(val) => {
                setToDate(val);
                setPage(1);
              }}
              min={fromDate}
              containerClassName="w-44"
            />
            <FormSelect
              label="Subject"
              value={courseId}
              onChange={(val) => {
                setCourseId(val);
                setPage(1);
              }}
              options={subjectOptions}
              emptyOptionLabel="All Subjects"
              containerClassName="w-56"
            />
            {(fromDate || toDate || courseId) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                  setCourseId("");
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        <PrintableReportLayout
          title="Student Attendance Report"
          subtitle="Overall summary, subject breakdown, and daily attendance log."
          metadata={metadata}
        >
          <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Overall %</p>
              <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-white/95">
                {overall?.percentage !== null && overall ? `${overall.percentage}%` : "-"}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Present</p>
              <p className="mt-1 text-xl font-semibold text-success-600 dark:text-success-400">
                {overall?.present ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Late</p>
              <p className="mt-1 text-xl font-semibold text-warning-600 dark:text-warning-400">
                {overall?.late ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Absent</p>
              <p className="mt-1 text-xl font-semibold text-error-600 dark:text-error-400">
                {overall?.absent ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Leave</p>
              <p className="mt-1 text-xl font-semibold text-blue-light-600 dark:text-blue-light-400">
                {overall?.leave ?? 0}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white/90">
                Subject-Wise Summary
              </h3>
              <StudentSubjectAttendanceTable
                rows={data?.data.bySubject ?? []}
                isLoading={loading}
              />
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white/90">
                Daily Attendance Log
              </h3>
              <AdminDataTable
                columns={historyColumns}
                rows={data?.data.history ?? []}
                rowKey={(row) => `${row.classId}-${row.date}`}
                isLoading={loading}
                loadingText="Loading attendance log..."
                emptyIcon={<CalenderIcon className="h-7 w-7 text-gray-400" />}
                emptyTitle="No attendance entries found"
                emptyDescription="Try clearing the date or subject filters."
                pagination={data?.data.pagination}
                onPageChange={setPage}
                itemLabel="classes"
              />
            </div>
          </div>
        </PrintableReportLayout>
      </div>
    </>
  );
};

export default StudentAttendancePage;
