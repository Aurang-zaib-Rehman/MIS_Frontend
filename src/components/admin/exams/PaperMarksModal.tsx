import React, { useEffect, useState } from "react";
import {
  CheckCircleIcon,
  DocsIcon,
  PaperPlaneIcon,
  PencilIcon,
  RegenerateIcon,
} from "@/icons";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { SecureTextArea } from "@/components/security";
import {
  AdminDataTable,
  ConfirmDialog,
  RESULT_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  getApiErrorMessage,
  getPaperResults,
  publishPaperResults,
  sendBackPaperResults,
  verifyPaperResults,
  type PaperResultsSheet,
  type PaperStudentResult,
} from "@/services/admin";
import CorrectMarkModal from "./CorrectMarkModal";

interface PaperMarksModalProps {
  examId: number | null;
  courseId: number | null;
  onClose: () => void;
  onChanged: () => void;
}

const PaperMarksModal: React.FC<PaperMarksModalProps> = ({
  examId,
  courseId,
  onClose,
  onChanged,
}) => {
  const [sheet, setSheet] = useState<PaperResultsSheet | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isActing, setIsActing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [confirmAction, setConfirmAction] = useState<"verify" | "publish" | null>(null);
  const [showSendBack, setShowSendBack] = useState(false);
  const [sendBackReason, setSendBackReason] = useState("");
  const [correctingStudent, setCorrectingStudent] = useState<PaperStudentResult | null>(null);

  useEffect(() => {
    if (!examId || !courseId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getPaperResults(examId, courseId);
        if (active) setSheet(data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load paper marks."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [examId, courseId, reloadKey]);

  const rows = sheet?.results ?? [];
  const allSubmitted = rows.length > 0 && rows.every((r) => r.resultStatus === "Submitted");
  const anySubmitted = rows.some((r) => r.resultStatus === "Submitted");
  const allVerified = rows.length > 0 && rows.every((r) => r.resultStatus === "Verified");

  const handleConfirmWorkflow = async () => {
    if (!examId || !courseId || !confirmAction) return;
    setIsActing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res =
        confirmAction === "verify"
          ? await verifyPaperResults(examId, courseId)
          : await publishPaperResults(examId, courseId);
      setSuccessMsg(res.message);
      setConfirmAction(null);
      setReloadKey((k) => k + 1);
      onChanged();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to update paper status."));
    } finally {
      setIsActing(false);
    }
  };

  const handleSendBackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examId || !courseId) return;
    const trimmed = sendBackReason.trim();
    if (trimmed.length < 5 || trimmed.length > 300) {
      setErrorMsg("Send-back reason must be between 5 and 300 characters.");
      return;
    }
    setIsActing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await sendBackPaperResults(examId, courseId, trimmed);
      setSuccessMsg(res.message);
      setShowSendBack(false);
      setSendBackReason("");
      setReloadKey((k) => k + 1);
      onChanged();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to send paper back."));
    } finally {
      setIsActing(false);
    }
  };

  const columns: AdminTableColumn<PaperStudentResult>[] = [
    {
      key: "student",
      header: "Student",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.fullName}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.admissionNo}</p>
        </div>
      ),
    },
    {
      key: "marks",
      header: "Marks",
      render: (row) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {row.marksObtained} / {sheet?.paper.totalMarks ?? 0}
        </span>
      ),
    },
    {
      key: "grade",
      header: "Grade",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.grade ?? "-"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={RESULT_STATUS_BADGE[row.resultStatus]} size="sm">
          {row.resultStatus}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "end",
      render: (row) =>
        row.resultStatus === "Published" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            startIcon={<PencilIcon className="h-3.5 w-3.5" />}
            onClick={() => setCorrectingStudent(row)}
          >
            Correct Mark
          </Button>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <>
      <Modal
        isOpen={Boolean(examId && courseId)}
        onClose={() => !isActing && onClose()}
        className="max-w-4xl p-6 sm:p-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between pr-8">
          <div>
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {sheet ? `${sheet.paper.subject} Marks` : "Paper Marks"}
            </h4>
            {sheet && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {sheet.paper.examTitle} | Examiner: {sheet.paper.teacher} | Pass:{" "}
                {sheet.paper.passingMarks} / {sheet.paper.totalMarks}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {anySubmitted && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                startIcon={<RegenerateIcon className="h-3.5 w-3.5" />}
                onClick={() => setShowSendBack((prev) => !prev)}
                disabled={isActing}
              >
                Send Back
              </Button>
            )}
            {allSubmitted && (
              <Button
                type="button"
                size="sm"
                startIcon={<CheckCircleIcon className="h-3.5 w-3.5" />}
                onClick={() => setConfirmAction("verify")}
                disabled={isActing}
              >
                Verify Marks
              </Button>
            )}
            {allVerified && (
              <Button
                type="button"
                size="sm"
                startIcon={<PaperPlaneIcon className="h-3.5 w-3.5" />}
                onClick={() => setConfirmAction("publish")}
                disabled={isActing}
              >
                Publish Results
              </Button>
            )}
          </div>
        </div>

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

        {showSendBack && (
          <form
            onSubmit={handleSendBackSubmit}
            className="mt-4 rounded-xl border border-warning-200 bg-warning-50/50 p-4 dark:border-warning-500/30 dark:bg-warning-500/10"
          >
            <SecureTextArea
              label="Reason for Sending Back"
              required
              rows={2}
              maxLength={300}
              value={sendBackReason}
              onValueChange={setSendBackReason}
              placeholder="Specify what the teacher needs to review"
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowSendBack(false);
                  setSendBackReason("");
                }}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isActing}>
                {isActing ? "Sending..." : "Confirm Send Back"}
              </Button>
            </div>
          </form>
        )}

        <div className="mt-5 max-h-[60vh] overflow-y-auto pr-1">
          <AdminDataTable
            columns={columns}
            rows={rows}
            rowKey={(r) => r.studentId}
            isLoading={isLoading}
            loadingText="Loading paper marks..."
            emptyIcon={<DocsIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No marks entered yet"
            emptyDescription="Marks will appear once the teacher saves them."
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmWorkflow}
        title={confirmAction === "verify" ? "Verify Paper Marks" : "Publish Paper Results"}
        message={
          confirmAction === "verify"
            ? "Mark all submitted scores on this paper as verified?"
            : "Publish all verified scores so students can view them?"
        }
        confirmLabel={confirmAction === "verify" ? "Verify" : "Publish"}
        isLoading={isActing}
      />

      {examId && courseId && sheet && (
        <CorrectMarkModal
          isOpen={Boolean(correctingStudent)}
          onClose={() => setCorrectingStudent(null)}
          examId={examId}
          courseId={courseId}
          totalMarks={sheet.paper.totalMarks}
          student={correctingStudent}
          onCorrected={(msg) => {
            setSuccessMsg(msg);
            setReloadKey((k) => k + 1);
            onChanged();
          }}
        />
      )}
    </>
  );
};

export default PaperMarksModal;
