import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Label from "@/components/form/Label";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  generateFeeVouchers,
  getApiErrorMessage,
  type Darja,
} from "@/services/admin";

interface GenerateVouchersModalProps {
  isOpen: boolean;
  onClose: () => void;
  darjas: Darja[];
  defaultMonth: string;
  onGenerated: (message: string) => void;
}

const GenerateVouchersModal: React.FC<GenerateVouchersModalProps> = ({
  isOpen,
  onClose,
  darjas,
  defaultMonth,
  onGenerated,
}) => {
  const [month, setMonth] = useState(defaultMonth);
  const [dueDate, setDueDate] = useState("");
  const [darjaId, setDarjaId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setMonth(defaultMonth);
      setDueDate("");
      setDarjaId("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, defaultMonth]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!/^\d{4}-\d{2}$/.test(month)) {
      setFormError("Please select a valid billing month.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await generateFeeVouchers({
        month,
        dueDate: dueDate || undefined,
        darjaId: darjaId ? Number(darjaId) : undefined,
      });
      const extra =
        res.data.noFeeSet.length > 0
          ? ` (${res.data.noFeeSet.length} skipped without fee rate)`
          : "";
      onGenerated(`${res.message}${extra}`);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to generate fee vouchers."));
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
        Generate Monthly Vouchers
      </h4>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Create fee vouchers for active enrolled students. Existing vouchers are skipped.
      </p>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <Label htmlFor="gen-voucher-month">
            Billing Month<span className="ms-0.5 text-error-500">*</span>
          </Label>
          <input
            id="gen-voucher-month"
            type="month"
            required
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
          />
        </div>

        <FormDateInput
          label="Due Date (Optional)"
          value={dueDate}
          min={month ? `${month}-01` : undefined}
          onChange={setDueDate}
        />

        <FormSelect
          label="Darja (Optional)"
          value={darjaId}
          onChange={setDarjaId}
          options={darjas.map((d) => ({ value: String(d.id), label: d.name }))}
          emptyOptionLabel="All Darjas"
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Generate Vouchers"
          loadingLabel="Generating..."
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default GenerateVouchersModal;
