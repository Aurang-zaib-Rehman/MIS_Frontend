import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { ModalFooter } from "@/components/admin/common";
import {
  correctPublishedMark,
  getApiErrorMessage,
  type PaperStudentResult,
} from "@/services/admin";

interface CorrectMarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: number;
  courseId: number;
  totalMarks: number;
  student: PaperStudentResult | null;
  onCorrected: (message: string) => void;
}

const CorrectMarkModal: React.FC<CorrectMarkModalProps> = ({
  isOpen,
  onClose,
  examId,
  courseId,
  totalMarks,
  student,
  onCorrected,
}) => {
  const [marksObtained, setMarksObtained] = useState("");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !student) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setMarksObtained(String(student.marksObtained));
      setReason("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, student]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setFormError(null);

    const parsedMarks = Number(marksObtained);
    const trimmedReason = reason.trim();

    if (!Number.isFinite(parsedMarks) || parsedMarks < 0 || parsedMarks > totalMarks) {
      setFormError(`Marks must be between 0 and ${totalMarks}.`);
      return;
    }
    if (trimmedReason.length < 5 || trimmedReason.length > 300) {
      setFormError("Correction reason must be between 5 and 300 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await correctPublishedMark(examId, courseId, student.studentId, {
        marksObtained: parsedMarks,
        reason: trimmedReason,
      });
      onCorrected(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to correct published mark."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-md p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Correct Published Mark
      </h4>
      {student && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {student.fullName} ({student.admissionNo}) | Max Marks: {totalMarks}
        </p>
      )}

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <SecureInput
          label="Corrected Marks"
          preset="decimal"
          required
          value={marksObtained}
          onValueChange={setMarksObtained}
        />

        <SecureTextArea
          label="Audit Reason"
          required
          rows={3}
          maxLength={300}
          value={reason}
          onValueChange={setReason}
          placeholder="Explain why this published mark is being corrected"
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Save Correction"
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default CorrectMarkModal;
