import React from "react";
import { CheckLineIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import { AdminDataTable, type AdminTableColumn } from "@/components/admin/common";
import type { StudentAttendanceBySubject } from "@/services/student";

interface StudentSubjectAttendanceTableProps {
  rows: StudentAttendanceBySubject[];
  isLoading: boolean;
}

const StudentSubjectAttendanceTable: React.FC<StudentSubjectAttendanceTableProps> = ({
  rows,
  isLoading,
}) => {
  const columns: AdminTableColumn<StudentAttendanceBySubject>[] = [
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
      key: "total",
      header: "Held",
      render: (row) => <span className="text-sm">{row.totalClasses}</span>,
    },
    {
      key: "present",
      header: "Present",
      render: (row) => (
        <span className="text-sm font-medium text-success-600 dark:text-success-400">
          {row.present}
        </span>
      ),
    },
    {
      key: "late",
      header: "Late",
      render: (row) => (
        <span className="text-sm font-medium text-warning-600 dark:text-warning-400">
          {row.late}
        </span>
      ),
    },
    {
      key: "absent",
      header: "Absent",
      render: (row) => (
        <span className="text-sm font-medium text-error-600 dark:text-error-400">
          {row.absent}
        </span>
      ),
    },
    {
      key: "leave",
      header: "Leave",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.leave}</span>
      ),
    },
    {
      key: "percent",
      header: "Attendance %",
      align: "end",
      render: (row) => {
        if (row.percentage === null) return <span className="text-xs text-gray-400">-</span>;
        return (
          <Badge
            color={
              row.percentage >= 75 ? "success" : row.percentage >= 50 ? "warning" : "error"
            }
            size="sm"
          >
            {row.percentage}%
          </Badge>
        );
      },
    },
  ];

  return (
    <AdminDataTable
      columns={columns}
      rows={rows}
      rowKey={(row) => row.subject.id}
      isLoading={isLoading}
      loadingText="Loading subject summary..."
      emptyIcon={<CheckLineIcon className="h-7 w-7 text-gray-400" />}
      emptyTitle="No subject attendance yet"
      emptyDescription="Attendance counts per subject will appear once classes are held."
    />
  );
};

export default StudentSubjectAttendanceTable;
