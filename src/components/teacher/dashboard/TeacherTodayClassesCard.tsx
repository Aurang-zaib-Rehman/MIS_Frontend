import React from "react";
import { Link } from "react-router";
import { CalenderIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  CLASS_SESSION_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import type { TeacherDashboardClass } from "@/services/teacher";

interface TeacherTodayClassesCardProps {
  classes: TeacherDashboardClass[];
  dayName: string;
  isLoading: boolean;
}

const TeacherTodayClassesCard: React.FC<TeacherTodayClassesCardProps> = ({
  classes,
  dayName,
  isLoading,
}) => {
  const columns: AdminTableColumn<TeacherDashboardClass>[] = [
    {
      key: "period",
      header: "Period",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            Period {row.period}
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
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.subject}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.darja} | {row.room}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Class Status",
      render: (row) =>
        row.classStatus === "Not created yet" ? (
          <Badge color="light" size="sm">
            Not created yet
          </Badge>
        ) : (
          <Badge color={CLASS_SESSION_BADGE[row.classStatus]} size="sm">
            {row.classStatus}
          </Badge>
        ),
    },
    {
      key: "attendance",
      header: "Attendance",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {row.attendanceMarked}/{row.students}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "end",
      render: (row) => {
        if (!row.classSessionId || row.classStatus === "Cancelled") {
          return <span className="text-xs text-gray-400">-</span>;
        }
        return (
          <Link
            to={`/teacher/attendance?classId=${row.classSessionId}`}
            className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            {row.attendanceTaken ? "View Attendance" : "Mark Attendance"}
          </Link>
        );
      },
    },
  ];

  return (
    <ComponentCard title={`Today's Classes (${dayName})`}>
      <AdminDataTable
        columns={columns}
        rows={classes}
        rowKey={(row) => `${row.timetableId}-${row.classSessionId ?? "none"}`}
        isLoading={isLoading}
        loadingText="Loading today's schedule..."
        emptyIcon={<CalenderIcon className="h-7 w-7 text-gray-400" />}
        emptyTitle="No classes scheduled today"
        emptyDescription="Your assigned timetable has no periods on this day."
      />
    </ComponentCard>
  );
};

export default TeacherTodayClassesCard;
