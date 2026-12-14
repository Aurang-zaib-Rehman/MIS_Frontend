import React, { useState } from "react";
import { useSearchParams } from "react-router";
import { DocsIcon, PencilIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  EXAM_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatDisplayDate } from "@/services/admin";
import { getMyExamPapers, type TeacherExamPaperSummary } from "@/services/teacher";
import TeacherMarksEntryModal from "@/components/teacher/marks/TeacherMarksEntryModal";

const TeacherMarksPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialExamId = Number(searchParams.get("examId"));
  const initialCourseId = Number(searchParams.get("courseId"));

  const [selectedPaper, setSelectedPaper] = useState<{
    examId: number;
    courseId: number;
  } | null>(
    Number.isInteger(initialExamId) &&
      initialExamId > 0 &&
      Number.isInteger(initialCourseId) &&
      initialCourseId > 0
      ? { examId: initialExamId, courseId: initialCourseId }
      : null,
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data, loading, error, reload } = useAsyncQuery(() => getMyExamPapers(), []);

  const handleCloseModal = () => {
    setSelectedPaper(null);
    if (searchParams.has("examId") || searchParams.has("courseId")) {
      const next = new URLSearchParams(searchParams);
      next.delete("examId");
      next.delete("courseId");
      setSearchParams(next, { replace: true });
    }
  };

  const columns: AdminTableColumn<TeacherExamPaperSummary>[] = [
    {
      key: "exam",
      header: "Exam & Subject",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.subject.title}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.examTitle} ({row.darja.name})
          </p>
        </div>
      ),
    },
    {
      key: "date",
      header: "Date / Marks",
      render: (row) => (
        <div className="text-xs">
          <p className="text-gray-800 dark:text-white/90">{formatDisplayDate(row.examDate)}</p>
          <p className="text-gray-500 dark:text-gray-400">
            Total {row.totalMarks} | Pass {row.passingMarks}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Exam Status",
      render: (row) => (
        <Badge color={EXAM_STATUS_BADGE[row.examStatus]} size="sm">
          {row.examStatus}
        </Badge>
      ),
    },
    {
      key: "progress",
      header: "Progress",
      render: (row) => (
        <div className="text-xs text-gray-700 dark:text-gray-300">
          <p className="font-medium">
            {row.marksEntered}/{row.students} entered
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Draft: {row.draft} | Submitted: {row.submitted}
          </p>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "end",
      render: (row) => {
        const editable = row.examStatus === "Ongoing" && row.submitted < row.students;
        return (
          <Button
            type="button"
            variant={editable ? "primary" : "outline"}
            size="sm"
            startIcon={<PencilIcon className="h-3.5 w-3.5" />}
            onClick={() =>
              setSelectedPaper({ examId: row.examId, courseId: row.subject.id })
            }
          >
            {editable ? "Enter Marks" : "View Marks"}
          </Button>
        );
      },
    },
  ];

  return (
    <>
      <PageMeta
        title="Exam Marks | Madrassa MIS"
        description="Enter draft marks and submit final exam papers."
      />
      <PageBreadcrumb pageTitle="Exam Marks Entry" />

      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load exam papers" onRetry={reload} />
        {successMsg && <Alert variant="success" title="Updated" message={successMsg} />}

        <ComponentCard
          title="Assigned Exam Papers"
          desc="Save draft marks and submit once complete."
        >
          <AdminDataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(row) => `${row.examId}-${row.subject.id}`}
            isLoading={loading}
            loadingText="Loading exam papers..."
            emptyIcon={<DocsIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No exam papers assigned"
            emptyDescription="No examination subjects are currently assigned to you."
          />
        </ComponentCard>
      </div>

      <TeacherMarksEntryModal
        key={selectedPaper ? `${selectedPaper.examId}-${selectedPaper.courseId}` : "closed"}
        paperRef={selectedPaper}
        onClose={handleCloseModal}
        onChanged={(msg) => {
          setSuccessMsg(msg);
          reload();
        }}
      />
    </>
  );
};

export default TeacherMarksPage;
