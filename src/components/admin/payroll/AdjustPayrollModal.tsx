import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { ModalFooter } from "@/components/admin/common";
import {
  adjustPayroll,
  cancelPayroll,
  formatCurrency,
  getApiErrorMessage,
  type PayrollRecord,
} from "@/services/admin";

interface AdjustPayrollModalProps {
  mode: "adjust" | "cancel" | null;
  payroll: PayrollRecord | null;
  onClose: () => void;
  onUpdated: (message: string) => void;
}

const AdjustPayrollModal: React.FC<AdjustPayrollModalProps> = ({
  mode,
  payroll,
  onClose,
  onUpdated,
}) => {
  const [bonus, setBonus] = useState("0");
  const [deductions, setDeductions] = useState("0");
  const [advanceDeduction, setAdvanceDeduction] = useState("0");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!payroll || !mode) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setBonus(String(payroll.bonus));
      setDeductions(String(payroll.deductions));
      setAdvanceDeduction(String(payroll.advanceDeduction));
      setReason("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [payroll, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payroll || !mode) return;
    setFormError(null);
    const trimmedReason = reason.trim();
    if (trimmedReason.length < 5 || trimmedReason.length > 300) {
      setFormError("Reason must be between 5 and 300 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "cancel") {
        const res = await cancelPayroll(payroll.id, trimmedReason);
        onUpdated(res.message);
      } else {
        const b = Number(bonus);
        const d = Number(deductions);
        const a = Number(advanceDeduction);
        if (!Number.isFinite(b) || b < 0 || !Number.isFinite(d) || d < 0 || !Number.isFinite(a) || a < 0) {
          setFormError("All adjustment amounts must be 0 or greater.");
          setIsSubmitting(false);
          return;
        }
        const res = await adjustPayroll(payroll.id, {
          bonus: b,
          deductions: d,
          advanceDeduction: a,
          reason: trimmedReason,
        });
        onUpdated(res.message);
      }
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to update payroll."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(payroll && mode)}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-md p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        {mode === "cancel" ? "Cancel Payroll Line" : "Adjust Salary Payroll"}
      </h4>
      {payroll && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {payroll.staff.fullName} | Basic: {formatCurrency(payroll.basicSalary)}
        </p>
      )}

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === "adjust" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SecureInput
              label="Bonus"
              preset="decimal"
              required
              value={bonus}
              onValueChange={setBonus}
            />
            <SecureInput
              label="Deductions"
              preset="decimal"
              required
              value={deductions}
              onValueChange={setDeductions}
            />
            <SecureInput
              label="Advance"
              preset="decimal"
              required
              value={advanceDeduction}
              onValueChange={setAdvanceDeduction}
            />
          </div>
        )}

        <SecureTextArea
          label="Audit Reason"
          required
          rows={3}
          maxLength={300}
          value={reason}
          onValueChange={setReason}
          placeholder={
            mode === "cancel"
              ? "Explain why this payroll entry is being cancelled"
              : "Explain the bonus or deduction adjustment"
          }
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel={mode === "cancel" ? "Cancel Payroll" : "Save Adjustments"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default AdjustPayrollModal;
