import React, { useState } from "react";
import { useSearchParams } from "react-router";
import { CalenderIcon, CheckLineIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  CLASS_SESSION_BADGE,
  FormDateInput,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatDisplayDate, getLocalIsoDate } from "@/services/admin";
import { getMyClasses, type TeacherClassItem } from "@/services/teacher";
import TeacherClassAttendanceModal from "@/components/teacher/attendance/TeacherClassAttendanceModal";

const TeacherAttendancePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialClassParam = Number(searchParams.get("classId"));

  const [fromDate, setFromDate] = useState(() => getLocalIsoDate());
  const [toDate, setToDate] = useState(() => getLocalIsoDate());
  const [activeClassId, setActiveClassId] = useState<number | null>(
    Number.isInteger(initialClassParam) && initialClassParam > 0 ? initialClassParam : null,
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [autoConvertedList, setAutoConvertedList] = useState<
    Array<{ studentId: number; admissionNo: string }>
  >([]);

  const { data, loading, error, reload } = useAsyncQuery(
    () => getMyClasses({ fromDate: fromDate || undefined, toDate: toDate || undefined }),
    [fromDate, toDate],
  );

  const handleCloseModal = () => {
    setActiveClassId(null);
    if (searchParams.has("classId")) {
      const next = new URLSearchParams(searchParams);
      next.delete("classId");
      setSearchParams(next, { replace: true });
    }
  };

  const columns: AdminTableColumn<TeacherClassItem>[] = [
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
      header: "Subject & Darja",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.subject.title}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.darja.name} | {row.room}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Class Status",
      render: (row) => (
        <Badge color={CLASS_SESSION_BADGE[row.status]} size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      key: "editWindow",
      header: "Edit Window",
      render: (row) => {
        if (row.status === "Scheduled") {
          return (
            <Badge color="info" size="sm">
              Ready to Mark
            </Badge>
          );
        }
        if (row.status === "Cancelled") {
          return <span className="text-xs text-gray-400">-</span>;
        }
        return (
          <Badge color={row.editWindowOpen ? "success" : "light"} size="sm">
            {row.editWindowOpen ? "Open" : "Closed"}
          </Badge>
        );
      },
    },
    {
      key: "action",
      header: "Action",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant={row.status === "Scheduled" || row.editWindowOpen ? "primary" : "outline"}
          size="sm"
          startIcon={<CheckLineIcon className="h-3.5 w-3.5" />}
          onClick={() => setActiveClassId(row.id)}
          disabled={row.status === "Cancelled"}
        >
          {row.status === "Scheduled"
            ? "Mark Attendance"
            : row.editWindowOpen
              ? "Edit Attendance"
              : "View Sheet"}
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageMeta
        title="Class Attendance | Madrassa MIS"
        description="Mark and review student attendance for assigned classes."
      />
      <PageBreadcrumb pageTitle="Class Attendance" />

      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load classes" onRetry={reload} />
        {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}
        {autoConvertedList.length > 0 && (
          <Alert
            variant="warning"
            title="Auto-Converted to Absent (3 Consecutive Lates)"
            message={`Students converted automatically: ${autoConvertedList.map((s) => s.admissionNo).join(", ")}.`}
          />
        )}

        <ComponentCard title="My Dated Classes" desc="Select a date range to mark attendance.">
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <FormDateInput
              label="From Date"
              value={fromDate}
              onChange={setFromDate}
              containerClassName="w-44"
            />
            <FormDateInput
              label="To Date"
              value={toDate}
              onChange={setToDate}
              min={fromDate}
              containerClassName="w-44"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const today = getLocalIsoDate();
                setFromDate(today);
                setToDate(today);
              }}
            >
              Today
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const today = getLocalIsoDate();
                const weekAgo = getLocalIsoDate(new Date(Date.now() - 6 * 86400000));
                setFromDate(weekAgo);
                setToDate(today);
              }}
            >
              Last 7 Days
            </Button>
          </div>

          <AdminDataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(row) => row.id}
            isLoading={loading}
            loadingText="Loading assigned classes..."
            emptyIcon={<CalenderIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No classes found"
            emptyDescription="No dated class sessions exist for the selected dates."
          />
        </ComponentCard>
      </div>

      <TeacherClassAttendanceModal
        key={activeClassId ?? "closed"}
        classSessionId={activeClassId}
        onClose={handleCloseModal}
        onSaved={(msg, converted) => {
          setSuccessMsg(msg);
          setAutoConvertedList(converted);
          reload();
        }}
      />
    </>
  );
};

export default TeacherAttendancePage;
