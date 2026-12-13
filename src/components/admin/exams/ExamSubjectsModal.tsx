import React, { useEffect, useState } from "react";
import { DocsIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  ConfirmDialog,
  EXAM_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  addExamSubject,
  formatDisplayDate,
  getApiErrorMessage,
  getExam,
  listCourses,
  removeExamSubject,
  updateExamSubject,
  type AddExamSubjectPayload,
  type Course,
  type ExamDetail,
  type ExamSubjectRecord,
  type StaffMember,
  type UpdateExamSubjectPayload,
} from "@/services/admin";
import ExamSubjectForm from "./ExamSubjectForm";

interface ExamSubjectsModalProps {
  examId: number | null;
  staffList: StaffMember[];
  onClose: () => void;
  onUpdated: () => void;
}

const ExamSubjectsModal: React.FC<ExamSubjectsModalProps> = ({
  examId,
  staffList,
  onClose,
  onUpdated,
}) => {
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingSubject, setEditingSubject] = useState<ExamSubjectRecord | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<ExamSubjectRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!examId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      setSuccessMsg(null);
      setEditingSubject(null);
      try {
        const detail = await getExam(examId);
        const darjaCourses = await listCourses({ darjaId: detail.darja.id, status: "Active" });
        if (!active) return;
        setExam(detail);
        setCourses(darjaCourses);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load exam papers."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [examId]);

  const handleAdd = async (payload: AddExamSubjectPayload) => {
    if (!exam) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await addExamSubject(exam.id, payload);
      setExam(res.data);
      setSuccessMsg(res.message);
      onUpdated();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to add subject."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (courseId: number, payload: UpdateExamSubjectPayload) => {
    if (!exam) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await updateExamSubject(exam.id, courseId, payload);
      setExam(res.data);
      setEditingSubject(null);
      setSuccessMsg(res.message);
      onUpdated();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to update subject."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!exam || !deletingSubject) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await removeExamSubject(exam.id, deletingSubject.subject.id);
      setExam(res.data);
      setDeletingSubject(null);
      setSuccessMsg(res.message);
      onUpdated();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to remove subject."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const canModify = exam && exam.status !== "Completed";

  const columns: AdminTableColumn<ExamSubjectRecord>[] = [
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
      key: "teacher",
      header: "Examiner",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.teacher.fullName}</span>
      ),
    },
    {
      key: "date",
      header: "Paper Date",
      render: (row) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {formatDisplayDate(row.examDate)}
        </span>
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
      key: "actions",
      header: "Actions",
      align: "end",
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          {canModify && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              startIcon={<PencilIcon className="h-3.5 w-3.5" />}
              onClick={() => setEditingSubject(row)}
            >
              Edit
            </Button>
          )}
          {exam?.status === "Scheduled" && row.resultCount === 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              startIcon={<TrashBinIcon className="h-3.5 w-3.5 text-error-500" />}
              onClick={() => setDeletingSubject(row)}
            >
              Remove
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <Modal
        isOpen={Boolean(examId)}
        onClose={() => !isSubmitting && onClose()}
        className="max-w-4xl p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center gap-3">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {exam ? exam.title : "Exam Papers"}
          </h4>
          {exam && (
            <Badge color={EXAM_STATUS_BADGE[exam.status]} size="sm">
              {exam.status}
            </Badge>
          )}
        </div>
        {exam && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {exam.darja.name} | {exam.session.name} | {formatDisplayDate(exam.startDate)} to{" "}
            {formatDisplayDate(exam.endDate)}
          </p>
        )}

        {errorMsg && (
          <div className="mt-4">
            <Alert variant="error" title="Error" message={errorMsg} />
          </div>
        )}
        {successMsg && (
          <div className="mt-4">
            <Alert variant="success" title="Updated" message={successMsg} />
          </div>
        )}

        <div className="mt-5 max-h-[65vh] space-y-5 overflow-y-auto pr-1">
          {exam && canModify && (
            <ExamSubjectForm
              exam={exam}
              courses={courses}
              staffList={staffList}
              editingSubject={editingSubject}
              isSubmitting={isSubmitting}
              onCancelEdit={() => setEditingSubject(null)}
              onAdd={handleAdd}
              onUpdate={handleUpdate}
              onValidationError={setErrorMsg}
            />
          )}

          <AdminDataTable
            columns={columns}
            rows={exam?.subjects ?? []}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            loadingText="Loading exam papers..."
            emptyIcon={<DocsIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No subjects added yet"
            emptyDescription="Add at least one subject before starting this exam."
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingSubject)}
        onClose={() => setDeletingSubject(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Exam Paper"
        message={
          deletingSubject
            ? `Remove ${deletingSubject.subject.title} from this exam?`
            : ""
        }
        confirmLabel="Remove"
        variant="danger"
        isLoading={isSubmitting}
      />
    </>
  );
};

export default ExamSubjectsModal;
