import React, { useEffect, useState } from "react";
import { CheckCircleIcon, GroupIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  ConfirmDialog,
  EXAM_STATUS_BADGE,
} from "@/components/admin/common";
import { formatDisplayDate, getApiErrorMessage } from "@/services/admin";
import {
  getPaperMarksSheet,
  saveDraftMarks,
  submitFinalMarks,
  type TeacherPaperMarksSheet,
  type TeacherPaperStudentMark,
} from "@/services/teacher";
import { buildMarksEntryColumns, parseMarksDraft } from "./marksEntryColumns";

interface TeacherMarksEntryModalProps {
  paperRef: { examId: number; courseId: number } | null;
  onClose: () => void;
  onChanged: (message: string) => void;
}

function buildDraftMap(students: TeacherPaperStudentMark[]): Record<number, string> {
  const map: Record<number, string> = {};
  for (const st of students) {
    map[st.studentId] = st.marksObtained === null ? "" : String(st.marksObtained);
  }
  return map;
}

const TeacherMarksEntryModal: React.FC<TeacherMarksEntryModalProps> = ({
  paperRef,
  onClose,
  onChanged,
}) => {
  const [sheet, setSheet] = useState<TeacherPaperMarksSheet | null>(null);
  const [draft, setDraft] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!paperRef) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setLoadError(null);
      setFormError(null);
      setInfoMsg(null);
      try {
        const res = await getPaperMarksSheet(paperRef.examId, paperRef.courseId);
        if (!active) return;
        setSheet(res);
        setDraft(buildDraftMap(res.students));
      } catch (err: unknown) {
        if (active) setLoadError(err);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [paperRef]);

  if (!paperRef) return null;

  const paper = sheet?.paper;
  const isOngoing = paper?.examStatus === "Ongoing";
  const isRowEditable = (row: TeacherPaperStudentMark) =>
    Boolean(isOngoing && (!row.resultStatus || row.resultStatus === "Draft"));

  const editableStudents = (sheet?.students ?? []).filter(isRowEditable);
  const allEntered =
    Boolean(sheet && sheet.students.length > 0) &&
    (sheet?.students ?? []).every((st) => (draft[st.studentId] ?? "").trim() !== "");

  const handleSaveDraft = async () => {
    if (!paper) return;
    setFormError(null);
    setInfoMsg(null);
    const { error, records } = parseMarksDraft(editableStudents, draft, paper.totalMarks);
    if (error) return setFormError(error);
    if (records.length === 0) return setFormError("Enter marks for at least one student.");

    setIsSaving(true);
    try {
      const res = await saveDraftMarks(paperRef.examId, paperRef.courseId, records);
      const refreshed = await getPaperMarksSheet(paperRef.examId, paperRef.courseId);
      setSheet(refreshed);
      setDraft(buildDraftMap(refreshed.students));
      setInfoMsg(res.message);
      onChanged(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save draft marks."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!paper) return;
    setFormError(null);
    setInfoMsg(null);
    const { error, records } = parseMarksDraft(editableStudents, draft, paper.totalMarks);
    if (error) {
      setConfirmSubmit(false);
      return setFormError(error);
    }
    setIsSubmitting(true);
    let savedDraftBeforeSubmit = false;
    try {
      if (records.length > 0) {
        await saveDraftMarks(paperRef.examId, paperRef.courseId, records);
        savedDraftBeforeSubmit = true;
      }
      const res = await submitFinalMarks(paperRef.examId, paperRef.courseId);
      setConfirmSubmit(false);
      onClose();
      onChanged(res.message);
    } catch (err: unknown) {
      setConfirmSubmit(false);
      if (savedDraftBeforeSubmit) {
        try {
          const refreshed = await getPaperMarksSheet(paperRef.examId, paperRef.courseId);
          setSheet(refreshed);
          setDraft(buildDraftMap(refreshed.students));
        } catch {
          // Keep current view if secondary reload fails
        }
      }
      setFormError(getApiErrorMessage(err, "Failed to submit final marks."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = buildMarksEntryColumns({
    totalMarks: paper?.totalMarks,
    disabled: isSaving || isSubmitting,
    draft,
    isRowEditable,
    onChangeMark: (studentId, val) => setDraft((prev) => ({ ...prev, [studentId]: val })),
  });

  return (
    <>
      <Modal isOpen={Boolean(paperRef)} onClose={onClose} className="max-w-4xl p-6 sm:p-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white/95">
                {paper ? `${paper.subject.title} (${paper.darja.name})` : "Exam Marks Sheet"}
              </h4>
              {paper && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {paper.examTitle} | {formatDisplayDate(paper.examDate)} | Total:{" "}
                  {paper.totalMarks} | Passing: {paper.passingMarks}
                </p>
              )}
            </div>
            {paper && (
              <Badge color={EXAM_STATUS_BADGE[paper.examStatus]} size="sm">
                {paper.examStatus}
              </Badge>
            )}
          </div>

          <ApiErrorAlert error={loadError} title="Unable to load marks sheet" />
          {formError && <Alert variant="error" title="Error" message={formError} />}
          {infoMsg && <Alert variant="success" title="Saved" message={infoMsg} />}
          {paper && !isOngoing && (
            <Alert
              variant="info"
              title="Read-Only Sheet"
              message={`Marks can only be edited while the exam is Ongoing (current status: ${paper.examStatus}).`}
            />
          )}

          <div className="max-h-[52vh] overflow-y-auto">
            <AdminDataTable
              columns={columns}
              rows={sheet?.students ?? []}
              rowKey={(row) => row.studentId}
              isLoading={isLoading}
              loadingText="Loading student marks..."
              emptyIcon={<GroupIcon className="h-7 w-7 text-gray-400" />}
              emptyTitle="No students in paper"
              emptyDescription="No active students are enrolled for this Darja."
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSaving || isSubmitting}>
              Close
            </Button>
            {editableStudents.length > 0 && (
              <>
                <Button type="button" variant="outline" size="sm" onClick={handleSaveDraft} disabled={isSaving || isSubmitting}>
                  {isSaving ? "Saving Draft..." : "Save Draft"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  startIcon={<CheckCircleIcon className="h-4 w-4" />}
                  onClick={() => setConfirmSubmit(true)}
                  disabled={isSaving || isSubmitting || !allEntered}
                >
                  Submit Final Marks
                </Button>
              </>
            )}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        onConfirm={handleConfirmSubmit}
        title="Submit Final Marks"
        message="Submit all student marks for verification? You will not be able to edit marks after submission."
        confirmLabel="Submit Final Marks"
        isLoading={isSubmitting}
      />
    </>
  );
};

export default TeacherMarksEntryModal;
