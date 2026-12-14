import React from "react";
import { Link } from "react-router";
import { DocsIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  EXAM_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import { formatDisplayDate } from "@/services/admin";
import type { TeacherDashboardMarksTodo } from "@/services/teacher";

interface TeacherMarksTodoCardProps {
  items: TeacherDashboardMarksTodo[];
  isLoading: boolean;
}

const TeacherMarksTodoCard: React.FC<TeacherMarksTodoCardProps> = ({ items, isLoading }) => {
  const columns: AdminTableColumn<TeacherDashboardMarksTodo>[] = [
    {
      key: "paper",
      header: "Exam & Subject",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.subject.title}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.examTitle} ({row.darja})
          </p>
        </div>
      ),
    },
    {
      key: "date",
      header: "Exam Date",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {formatDisplayDate(row.examDate)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={EXAM_STATUS_BADGE[row.examStatus]} size="sm">
          {row.examStatus}
        </Badge>
      ),
    },
    {
      key: "progress",
      header: "Marks Progress",
      render: (row) => (
        <div className="text-xs text-gray-700 dark:text-gray-300">
          <p className="font-medium">
            {row.marksEntered}/{row.students} entered
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Draft: {row.draft} | Pending: {row.notEntered}
          </p>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "end",
      render: (row) => (
        <Link
          to={`/teacher/marks?examId=${row.examId}&courseId=${row.subject.id}`}
          className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          Enter Marks
        </Link>
      ),
    },
  ];

  return (
    <ComponentCard title="Pending Exam Marks">
      <AdminDataTable
        columns={columns}
        rows={items}
        rowKey={(row) => `${row.examId}-${row.subject.id}`}
        isLoading={isLoading}
        loadingText="Loading pending papers..."
        emptyIcon={<DocsIcon className="h-7 w-7 text-gray-400" />}
        emptyTitle="All assigned marks submitted"
        emptyDescription="No draft or missing marks remain for active exams."
      />
    </ComponentCard>
  );
};

export default TeacherMarksTodoCard;
