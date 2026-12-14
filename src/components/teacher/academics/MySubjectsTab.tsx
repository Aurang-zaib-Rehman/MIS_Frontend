import React, { useState } from "react";
import { FolderIcon, MultiUserIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatDisplayDate } from "@/services/admin";
import { getTeacherSubjects, type TeacherAssignedSubject } from "@/services/teacher";
import SubjectRosterModal from "./SubjectRosterModal";

const MySubjectsTab: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getTeacherSubjects(), []);
  const [rosterSubject, setRosterSubject] = useState<TeacherAssignedSubject | null>(null);

  const columns: AdminTableColumn<TeacherAssignedSubject>[] = [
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
      key: "darja",
      header: "Darja",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.darja.name}</span>
      ),
    },
    {
      key: "students",
      header: "Students",
      render: (row) => (
        <Badge color="info" size="sm">
          {row.studentCount} students
        </Badge>
      ),
    },
    {
      key: "assignedFrom",
      header: "Assigned From",
      render: (row) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {formatDisplayDate(row.assignedFrom)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<MultiUserIcon className="h-3.5 w-3.5" />}
          onClick={() => setRosterSubject(row)}
        >
          View Roster
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="space-y-4">
        <ApiErrorAlert error={error} title="Unable to load subjects" onRetry={reload} />

        <ComponentCard
          title="Assigned Subjects"
          desc={data?.session ? `Active session: ${data.session.name}` : undefined}
        >
          <AdminDataTable
            columns={columns}
            rows={data?.data ?? []}
            rowKey={(row) => row.assignmentId}
            isLoading={loading}
            loadingText="Loading assigned subjects..."
            emptyIcon={<FolderIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No subjects assigned"
            emptyDescription="No active subject assignments exist for the current session."
          />
        </ComponentCard>
      </div>

      <SubjectRosterModal
        key={rosterSubject?.subject.id ?? "closed"}
        subject={rosterSubject}
        onClose={() => setRosterSubject(null)}
      />
    </>
  );
};

export default MySubjectsTab;
