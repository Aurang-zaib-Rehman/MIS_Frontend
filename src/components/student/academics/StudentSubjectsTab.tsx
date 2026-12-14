import React from "react";
import { FolderIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  ApiErrorAlert,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { getStudentSubjects, type StudentSubjectItem } from "@/services/student";

const StudentSubjectsTab: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getStudentSubjects(), []);

  const columns: AdminTableColumn<StudentSubjectItem>[] = [
    {
      key: "title",
      header: "Subject",
      render: (row) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {row.title}
        </span>
      ),
    },
    {
      key: "credits",
      header: "Credit Hours",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {row.creditHours !== null ? row.creditHours : "-"}
        </span>
      ),
    },
    {
      key: "teacher",
      header: "Assigned Teacher",
      align: "end",
      render: (row) =>
        row.teacher ? (
          <Badge color="info" size="sm">
            {row.teacher}
          </Badge>
        ) : (
          <span className="text-xs text-gray-400">Not assigned yet</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <ApiErrorAlert error={error} title="Unable to load subjects" onRetry={reload} />

      <ComponentCard
        title="Enrolled Subjects"
        desc={
          data
            ? `${data.darja.name} | Session: ${data.session.name}`
            : undefined
        }
      >
        <AdminDataTable
          columns={columns}
          rows={data?.data ?? []}
          rowKey={(row) => row.id}
          isLoading={loading}
          loadingText="Loading enrolled subjects..."
          emptyIcon={<FolderIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No subjects found"
          emptyDescription="No active courses are configured for your current Darja."
        />
      </ComponentCard>
    </div>
  );
};

export default StudentSubjectsTab;
