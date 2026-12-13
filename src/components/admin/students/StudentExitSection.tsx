import React, { useState } from "react";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureTextArea } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { FormDateInput, FormSelect } from "@/components/admin/common";
import {
  CREATE_EXIT_TYPES,
  createExitRecord,
  getApiErrorMessage,
  getLocalIsoDate,
  type CreateExitType,
  type StudentRecord,
} from "@/services/admin";

const EXIT_OPTIONS = CREATE_EXIT_TYPES.map((t) => ({ value: t, label: t }));

interface StudentExitSectionProps {
  student: StudentRecord;
  onExitSaved: (message: string) => Promise<void>;
}

const StudentExitSection: React.FC<StudentExitSectionProps> = ({
  student,
  onExitSaved,
}) => {
  const [exitType, setExitType] = useState<CreateExitType>("Withdrawn");
  const [exitDate, setExitDate] = useState(() => getLocalIsoDate());
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [outstandingFees, setOutstandingFees] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const canExit = student.status === "Active" || student.status === "Suspended";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOutstandingFees(null);

    const check = validateAndSanitizeField(reason, {
      preset: "multilineText",
      required: true,
      minLength: 5,
      maxLength: 500,
      label: "Reason",
    });
    if (!check.valid) {
      setError(check.error ?? "Reason must be 5 to 500 characters.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await createExitRecord({
        studentId: student.id,
        exitType,
        exitDate: exitDate || undefined,
        reason: String(check.sanitized),
      });
      if (res.data.outstandingFees > 0) {
        setOutstandingFees(res.data.outstandingFees);
      }
      setReason("");
      await onExitSaved(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to record exit."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-error-200/70 bg-error-50/30 p-4 dark:border-error-500/20 dark:bg-error-500/[0.04]">
      <div>
        <h5 className="text-sm font-semibold uppercase tracking-wider text-error-600 dark:text-error-400">
          Record Exit (Kharij)
        </h5>
        <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-400">
          Closes current enrollment and disables portal login.
        </p>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}
      {outstandingFees !== null && outstandingFees > 0 && (
        <Alert
          variant="warning"
          title="Unpaid Dues"
          message={`Student has unpaid fees of PKR ${outstandingFees.toLocaleString()}.`}
        />
      )}

      {canExit ? (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelect
              label="Exit Type"
              required
              value={exitType}
              onChange={(v) => setExitType(v as CreateExitType)}
              options={EXIT_OPTIONS}
              disabled={isSaving}
            />
            <FormDateInput
              label="Exit Date"
              value={exitDate}
              onChange={setExitDate}
              disabled={isSaving}
            />
          </div>

          <SecureTextArea
            label="Reason"
            required
            minLength={5}
            maxLength={500}
            rows={2}
            value={reason}
            onValueChange={setReason}
            placeholder="Reason for leaving..."
            disabled={isSaving}
          />

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="bg-error-600! hover:bg-error-700!"
            >
              {isSaving ? "Saving..." : "Record Exit"}
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Student status is already <strong>{student.status}</strong>.
        </p>
      )}
    </div>
  );
};

export default StudentExitSection;
