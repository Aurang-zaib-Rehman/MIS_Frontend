import React, { useState } from "react";
import { DocsIcon, FileIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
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
import {
  getStudentResults,
  type StudentPublishedExamResult,
} from "@/services/student";
import StudentPortalResultCardModal from "@/components/student/results/StudentPortalResultCardModal";

const StudentResultsPage: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getStudentResults(), []);
  const [selectedExam, setSelectedExam] = useState<StudentPublishedExamResult | null>(null);

  const columns: AdminTableColumn<StudentPublishedExamResult>[] = [
    {
      key: "exam",
      header: "Examination",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.darja.name} | {row.session.name}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type & Date",
      render: (row) => (
        <div className="text-xs">
          <p className="font-medium text-gray-800 dark:text-white/90">{row.type}</p>
          <p className="text-gray-500 dark:text-gray-400">
            {formatDisplayDate(row.startDate)}
          </p>
        </div>
      ),
    },
    {
      key: "marks",
      header: "Marks Obtained",
      render: (row) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {row.totalObtained} / {row.totalMarks}
        </span>
      ),
    },
    {
      key: "percentage",
      header: "Percentage",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {row.percentage !== null ? `${row.percentage}%` : "-"}
        </span>
      ),
    },
    {
      key: "result",
      header: "Status",
      render: (row) => (
        <Badge
          color={
            row.result === "Pass" ? "success" : row.result === "Fail" ? "error" : "warning"
          }
          size="sm"
        >
          {row.result}
        </Badge>
      ),
    },
    {
      key: "card",
      header: "Result Card",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<FileIcon className="h-3.5 w-3.5" />}
          onClick={() => setSelectedExam(row)}
        >
          View / Print
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageMeta
        title="Exam Results | Madrassa MIS"
        description="View published examination history and print official result cards."
      />
      <PageBreadcrumb pageTitle="Exam Results" />

      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load exam results" onRetry={reload} />

        <ComponentCard
          title="Published Examinations"
          desc="Only officially published examination marks are displayed."
        >
          <AdminDataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(row) => row.examId}
            isLoading={loading}
            loadingText="Loading published results..."
            emptyIcon={<DocsIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No published results yet"
            emptyDescription="Your examination results will appear once published by administration."
          />
        </ComponentCard>
      </div>

      <StudentPortalResultCardModal
        exam={selectedExam}
        onClose={() => setSelectedExam(null)}
      />
    </>
  );
};

export default StudentResultsPage;
