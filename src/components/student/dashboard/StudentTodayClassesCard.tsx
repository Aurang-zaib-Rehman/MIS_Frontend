import React from "react";
import { CalenderIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  ATTENDANCE_STATUS_BADGE,
  CLASS_SESSION_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import type { StudentDashboardClass } from "@/services/student";

interface StudentTodayClassesCardProps {
  classes: StudentDashboardClass[];
  dayName: string;
  isLoading: boolean;
}

const StudentTodayClassesCard: React.FC<StudentTodayClassesCardProps> = ({
  classes,
  dayName,
  isLoading,
}) => {
  const columns: AdminTableColumn<StudentDashboardClass>[] = [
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
      header: "Subject & Teacher",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.subject}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.teacher} | {row.room}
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
      header: "My Attendance",
      align: "end",
      render: (row) =>
        row.myAttendance ? (
          <Badge color={ATTENDANCE_STATUS_BADGE[row.myAttendance]} size="sm">
            {row.myAttendance}
          </Badge>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <ComponentCard title={`Today's Classes (${dayName})`}>
      <AdminDataTable
        columns={columns}
        rows={classes}
        rowKey={(row) => `${row.period}-${row.subject}-${row.startTime ?? ""}`}
        isLoading={isLoading}
        loadingText="Loading today's schedule..."
        emptyIcon={<CalenderIcon className="h-7 w-7 text-gray-400" />}
        emptyTitle="No classes scheduled today"
        emptyDescription="Your Darja timetable has no periods on this day."
      />
    </ComponentCard>
  );
};

export default StudentTodayClassesCard;
