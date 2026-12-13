import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { FormDateInput, ModalFooter } from "@/components/admin/common";
import { createSession, getApiErrorMessage } from "@/services/admin";

interface SessionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasActiveSession: boolean;
  onCreated: (message: string) => void;
}

const SessionFormModal: React.FC<SessionFormModalProps> = ({
  isOpen,
  onClose,
  hasActiveSession,
  onCreated,
}) => {
  const [sessionName, setSessionName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [nameError, setNameError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const check = validateAndSanitizeField(sessionName, {
      preset: "plainText",
      required: true,
      minLength: 3,
      maxLength: 50,
      label: "Session Name",
    });
    if (!check.valid) {
      setNameError(check.error);
      setFormError(check.error ?? "Enter a valid session name.");
      return;
    }
    if (!startDate || !endDate) {
      setFormError("Start and end dates are required.");
      return;
    }
    if (endDate <= startDate) {
      setFormError("End date must be after start date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createSession({
        sessionName: String(check.sanitized),
        startDate,
        endDate,
      });
      onClose();
      onCreated(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to create session."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Create Academic Session
        </h4>
        {hasActiveSession && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Created as Closed while another session is active.
          </p>
        )}

        {formError && (
          <div className="mt-4">
            <Alert variant="error" title="Validation Error" message={formError} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          <SecureInput
            label="Session Name"
            preset="plainText"
            required
            minLength={3}
            maxLength={50}
            value={sessionName}
            onValueChange={(val, c) => {
              setSessionName(val);
              if (nameError && c.valid) setNameError(undefined);
              if (formError) setFormError(null);
            }}
            error={nameError}
            placeholder="e.g. 2026-2027"
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormDateInput
              label="Start Date"
              required
              value={startDate}
              onChange={(val) => {
                setStartDate(val);
                if (formError) setFormError(null);
              }}
              disabled={isSubmitting}
            />
            <FormDateInput
              label="End Date"
              required
              value={endDate}
              onChange={(val) => {
                setEndDate(val);
                if (formError) setFormError(null);
              }}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel="Create Session"
          loadingLabel="Creating..."
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default SessionFormModal;
