import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  formatCurrency,
  getApiErrorMessage,
  PAYMENT_METHODS,
  paySalary,
  type PaymentMethod,
  type PayrollRecord,
} from "@/services/admin";

interface PaySalaryModalProps {
  payroll: PayrollRecord | null;
  onClose: () => void;
  onPaid: (message: string, payrollId: number) => void;
}

const PaySalaryModal: React.FC<PaySalaryModalProps> = ({
  payroll,
  onClose,
  onPaid,
}) => {
  const [amountPaid, setAmountPaid] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [remarks, setRemarks] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!payroll) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setAmountPaid(String(payroll.remaining));
      setMethod("Cash");
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setRemarks("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [payroll]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payroll) return;
    setFormError(null);

    const parsed = Number(amountPaid);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > payroll.remaining) {
      setFormError(`Amount must be between 1 and ${formatCurrency(payroll.remaining)}.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await paySalary(payroll.id, {
        amountPaid: parsed,
        method,
        paymentDate: paymentDate || undefined,
        remarks: remarks.trim() || undefined,
      });
      onPaid(res.message, payroll.id);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to record salary payment."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(payroll)}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-lg p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Pay Staff Salary
      </h4>
      {payroll && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {payroll.staff.fullName} | Remaining: {formatCurrency(payroll.remaining)}
        </p>
      )}

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SecureInput
            label="Amount Paid"
            preset="decimal"
            required
            value={amountPaid}
            onValueChange={setAmountPaid}
          />
          <FormSelect
            label="Payment Method"
            required
            value={method}
            onChange={(v) => setMethod(v as PaymentMethod)}
            options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
          />
        </div>

        <FormDateInput
          label="Payment Date"
          value={paymentDate}
          onChange={setPaymentDate}
        />

        <SecureTextArea
          label="Remarks (Optional)"
          rows={2}
          maxLength={300}
          value={remarks}
          onValueChange={setRemarks}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Record Payment"
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default PaySalaryModal;
