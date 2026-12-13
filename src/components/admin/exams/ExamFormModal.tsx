import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createExam,
  EXAM_TYPES,
  getApiErrorMessage,
  toIsoDateOnly,
  updateExam,
  type AcademicSession,
  type Darja,
  type ExamRecord,
  type ExamType,
} from "@/services/admin";

interface ExamFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingExam: ExamRecord | null;
  sessions: AcademicSession[];
  darjas: Darja[];
  defaultSessionId: string;
  onSaved: (message: string) => void;
}

const ExamFormModal: React.FC<ExamFormModalProps> = ({
  isOpen,
  onClose,
  editingExam,
  sessions,
  darjas,
  defaultSessionId,
  onSaved,
}) => {
  const [examTitle, setExamTitle] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [darjaId, setDarjaId] = useState("");
  const [examType, setExamType] = useState<ExamType>("Term");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setFormError(null);
      if (editingExam) {
        setExamTitle(editingExam.title);
        setSessionId(String(editingExam.session.id));
        setDarjaId(String(editingExam.darja.id));
        setExamType(editingExam.type);
        setStartDate(toIsoDateOnly(editingExam.startDate));
        setEndDate(toIsoDateOnly(editingExam.endDate));
      } else {
        setExamTitle("");
        setSessionId(defaultSessionId);
        setDarjaId(darjas[0] ? String(darjas[0].id) : "");
        setExamType("Term");
        setStartDate("");
        setEndDate("");
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, editingExam, defaultSessionId, darjas]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!examTitle.trim() || !startDate || !endDate) {
      setFormError("Exam title, start date, and end date are required.");
      return;
    }
    if (endDate < startDate) {
      setFormError("End date must be on or after start date.");
      return;
    }
    if (!editingExam && !darjaId) {
      setFormError("Please select a Darja.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = editingExam
        ? await updateExam(editingExam.id, {
            examTitle: examTitle.trim(),
            examType,
            startDate,
            endDate,
          })
        : await createExam({
            examTitle: examTitle.trim(),
            darjaId: Number(darjaId),
            examType,
            startDate,
            endDate,
            sessionId: sessionId ? Number(sessionId) : undefined,
          });
      onSaved(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save exam."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-lg p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        {editingExam ? "Edit Exam" : "Create Exam"}
      </h4>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {editingExam
          ? "Update exam title, type, or schedule."
          : "Schedule a Term or Annual exam for a Darja."}
      </p>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <SecureInput
          label="Exam Title"
          preset="plainText"
          maxLength={120}
          required
          value={examTitle}
          onValueChange={setExamTitle}
          placeholder="e.g. First Term Examination 2026"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelect
            label="Academic Session"
            value={sessionId}
            onChange={setSessionId}
            disabled={Boolean(editingExam)}
            options={sessions.map((s) => ({
              value: String(s.id),
              label: `${s.name}${s.status === "Active" ? " (Active)" : ""}`,
            }))}
            emptyOptionLabel="Active session"
          />

          <FormSelect
            label="Darja"
            required
            value={darjaId}
            onChange={setDarjaId}
            disabled={Boolean(editingExam)}
            options={darjas.map((d) => ({
              value: String(d.id),
              label: d.name,
            }))}
            emptyOptionLabel="Select Darja"
          />
        </div>

        <FormSelect
          label="Exam Type"
          required
          value={examType}
          onChange={(v) => setExamType(v as ExamType)}
          options={EXAM_TYPES.map((t) => ({ value: t, label: t }))}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormDateInput
            label="Start Date"
            required
            value={startDate}
            onChange={setStartDate}
          />
          <FormDateInput
            label="End Date"
            required
            min={startDate || undefined}
            value={endDate}
            onChange={setEndDate}
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel={editingExam ? "Save Changes" : "Create Exam"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default ExamFormModal;
