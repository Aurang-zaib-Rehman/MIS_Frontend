import React, { useEffect, useState } from "react";
import { CheckCircleIcon, EyeIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  EXAM_STATUS_BADGE,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  getApiErrorMessage,
  getExamResultsOverview,
  listExams,
  type ExamPaperSummary,
  type ExamRecord,
  type ExamResultsOverview,
} from "@/services/admin";
import PaperMarksModal from "./PaperMarksModal";

interface ResultsReviewTabProps {
  examsVersion: number;
}

const ResultsReviewTab: React.FC<ResultsReviewTabProps> = ({ examsVersion }) => {
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [overview, setOverview] = useState<ExamResultsOverview | null>(null);
  const [isLoadingExams, setIsLoadingExams] = useState(false);
  const [isLoadingOverview, setIsLoadingOverview] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [activeCourseId, setActiveCourseId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadExams = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoadingExams(true);
      try {
        const res = await listExams({ limit: 100 });
        if (!active) return;
        setExams(res.data);
        setSelectedExamId((prev) => {
          if (prev && res.data.some((e) => String(e.id) === prev)) return prev;
          return res.data[0] ? String(res.data[0].id) : "";
        });
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load exams."));
      } finally {
        if (active) setIsLoadingExams(false);
      }
    };
    void loadExams();
    return () => {
      active = false;
    };
  }, [examsVersion]);

  useEffect(() => {
    if (!selectedExamId) return;
    let active = true;
    const loadOverview = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoadingOverview(true);
      setErrorMsg(null);
      try {
        const data = await getExamResultsOverview(Number(selectedExamId));
        if (active) setOverview(data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load exam results overview."));
      } finally {
        if (active) setIsLoadingOverview(false);
      }
    };
    void loadOverview();
    return () => {
      active = false;
    };
  }, [selectedExamId, reloadKey]);

  const columns: AdminTableColumn<ExamPaperSummary>[] = [
    {
      key: "subject",
      header: "Subject",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.subject.title}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Examiner: {row.teacher.fullName}
          </p>
        </div>
      ),
    },
    {
      key: "marks",
      header: "Marks (Pass / Total)",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {row.passingMarks} / {row.totalMarks}
        </span>
      ),
    },
    {
      key: "draft",
      header: "Draft",
      render: (row) => (
        <Badge color="light" size="sm">
          {row.draft}
        </Badge>
      ),
    },
    {
      key: "submitted",
      header: "Submitted",
      render: (row) => (
        <Badge color={row.submitted > 0 ? "warning" : "light"} size="sm">
          {row.submitted}
        </Badge>
      ),
    },
    {
      key: "verified",
      header: "Verified",
      render: (row) => (
        <Badge color={row.verified > 0 ? "info" : "light"} size="sm">
          {row.verified}
        </Badge>
      ),
    },
    {
      key: "published",
      header: "Published",
      render: (row) => (
        <Badge color={row.published > 0 ? "success" : "light"} size="sm">
          {row.published}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<EyeIcon className="h-3.5 w-3.5" />}
          onClick={() => setActiveCourseId(row.subject.id)}
        >
          Review Marks
        </Button>
      ),
    },
  ];

  return (
    <>
      <ComponentCard title="Marks Verification & Publishing">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-md">
            <FormSelect
              label="Select Exam"
              value={selectedExamId}
              onChange={setSelectedExamId}
              disabled={isLoadingExams}
              options={exams.map((e) => ({
                value: String(e.id),
                label: `${e.title} (${e.darja.name})`,
              }))}
              emptyOptionLabel={exams.length ? "Select an exam" : "No exams available"}
            />
          </div>

          {overview && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {overview.exam.darja}
              </span>
              <Badge color={EXAM_STATUS_BADGE[overview.exam.status]} size="sm">
                {overview.exam.status}
              </Badge>
            </div>
          )}
        </div>

        <AdminDataTable
          columns={columns}
          rows={selectedExamId ? (overview?.papers ?? []) : []}
          rowKey={(r) => r.subject.id}
          isLoading={isLoadingExams || isLoadingOverview}
          loadingText="Loading paper progress..."
          emptyIcon={<CheckCircleIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No papers to review"
          emptyDescription="Select an exam with assigned subjects to review submitted marks."
        />
      </ComponentCard>

      <PaperMarksModal
        key={selectedExamId && activeCourseId ? `${selectedExamId}-${activeCourseId}` : "closed"}
        examId={selectedExamId ? Number(selectedExamId) : null}
        courseId={activeCourseId}
        onClose={() => setActiveCourseId(null)}
        onChanged={() => setReloadKey((k) => k + 1)}
      />
    </>
  );
};

export default ResultsReviewTab;
