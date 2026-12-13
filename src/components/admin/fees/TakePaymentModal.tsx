import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createFeePayment,
  formatCurrency,
  getApiErrorMessage,
  PAYMENT_METHODS,
  type FeeVoucherRecord,
  type PaymentMethod,
} from "@/services/admin";

interface TakePaymentModalProps {
  voucher: FeeVoucherRecord | null;
  onClose: () => void;
  onPaid: (message: string, voucherId: number) => void;
}

const TakePaymentModal: React.FC<TakePaymentModalProps> = ({
  voucher,
  onClose,
  onPaid,
}) => {
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [referenceNo, setReferenceNo] = useState("");
  const [remarks, setRemarks] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!voucher) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setAmountPaid(String(voucher.outstanding));
      setPaymentMethod("Cash");
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setReferenceNo("");
      setRemarks("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [voucher]);

  const needsRef = paymentMethod !== "Cash";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucher) return;
    setFormError(null);

    const parsed = Number(amountPaid);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > voucher.outstanding) {
      setFormError(`Amount must be between 1 and ${formatCurrency(voucher.outstanding)}.`);
      return;
    }
    if (needsRef && !referenceNo.trim()) {
      setFormError("Reference number is required for non-cash payments.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createFeePayment({
        voucherId: voucher.id,
        amountPaid: parsed,
        paymentMethod,
        paymentDate: paymentDate || undefined,
        referenceNo: referenceNo.trim() || undefined,
        remarks: remarks.trim() || undefined,
      });
      onPaid(res.message, voucher.id);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to record payment."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(voucher)}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-lg p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Record Fee Payment
      </h4>
      {voucher && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {voucher.voucherNo} | {voucher.student.fullName} | Balance:{" "}
          {formatCurrency(voucher.outstanding)}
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
            value={paymentMethod}
            onChange={(v) => setPaymentMethod(v as PaymentMethod)}
            options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormDateInput
            label="Payment Date"
            value={paymentDate}
            onChange={setPaymentDate}
          />
          <SecureInput
            label="Reference No"
            preset="plainText"
            maxLength={50}
            required={needsRef}
            value={referenceNo}
            onValueChange={setReferenceNo}
            placeholder={needsRef ? "Required transaction / cheque ref" : "Optional"}
          />
        </div>

        <SecureTextArea
          label="Remarks (Optional)"
          rows={2}
          maxLength={300}
          value={remarks}
          onValueChange={setRemarks}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Receive Payment"
          loadingLabel="Saving..."
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default TakePaymentModal;
