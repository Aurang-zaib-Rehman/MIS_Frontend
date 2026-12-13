import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { ModalFooter } from "@/components/admin/common";
import {
  cancelFeeVoucher,
  formatCurrency,
  getApiErrorMessage,
  setVoucherDiscount,
  type FeeVoucherRecord,
} from "@/services/admin";

interface VoucherDiscountCancelModalProps {
  mode: "discount" | "cancel" | null;
  voucher: FeeVoucherRecord | null;
  onClose: () => void;
  onUpdated: (message: string) => void;
}

const VoucherDiscountCancelModal: React.FC<VoucherDiscountCancelModalProps> = ({
  mode,
  voucher,
  onClose,
  onUpdated,
}) => {
  const [discountAmount, setDiscountAmount] = useState("");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!voucher || !mode) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setDiscountAmount(String(voucher.discount));
      setReason("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [voucher, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucher || !mode) return;
    setFormError(null);

    const trimmedReason = reason.trim();
    if (trimmedReason.length < 5 || trimmedReason.length > 300) {
      setFormError("Reason must be between 5 and 300 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "discount") {
        const parsed = Number(discountAmount);
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > voucher.monthlyFee) {
          setFormError(`Discount must be between 0 and ${formatCurrency(voucher.monthlyFee)}.`);
          setIsSubmitting(false);
          return;
        }
        const res = await setVoucherDiscount(voucher.id, parsed, trimmedReason);
        onUpdated(res.message);
      } else {
        const res = await cancelFeeVoucher(voucher.id, trimmedReason);
        onUpdated(res.message);
      }
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to update voucher."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(voucher && mode)}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-md p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        {mode === "discount" ? "Apply Fee Discount" : "Cancel Fee Voucher"}
      </h4>
      {voucher && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {voucher.voucherNo} | {voucher.student.fullName} | Fee:{" "}
          {formatCurrency(voucher.monthlyFee)}
        </p>
      )}

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === "discount" && (
          <SecureInput
            label="Discount Amount"
            preset="decimal"
            required
            value={discountAmount}
            onValueChange={setDiscountAmount}
          />
        )}

        <SecureTextArea
          label="Reason"
          required
          rows={3}
          maxLength={300}
          value={reason}
          onValueChange={setReason}
          placeholder={
            mode === "discount"
              ? "State the concession or scholarship reason"
              : "Explain why this voucher is being cancelled"
          }
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel={mode === "discount" ? "Save Discount" : "Cancel Voucher"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default VoucherDiscountCancelModal;
