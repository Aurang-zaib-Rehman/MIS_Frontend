import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Label from "@/components/form/Label";
import { FormSelect, ModalFooter } from "@/components/admin/common";
import {
  generatePayroll,
  getApiErrorMessage,
  type StaffMember,
} from "@/services/admin";

interface GeneratePayrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffList: StaffMember[];
  defaultMonth: string;
  onGenerated: (message: string) => void;
}

const GeneratePayrollModal: React.FC<GeneratePayrollModalProps> = ({
  isOpen,
  onClose,
  staffList,
  defaultMonth,
  onGenerated,
}) => {
  const [month, setMonth] = useState(defaultMonth);
  const [staffId, setStaffId] = useState("");
  const [deductAbsences, setDeductAbsences] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setMonth(defaultMonth);
      setStaffId("");
      setDeductAbsences(false);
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
      setFormError("Please select a valid payroll month.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await generatePayroll({
        month,
        staffId: staffId ? Number(staffId) : undefined,
        deductAbsences,
      });
      onGenerated(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to generate payroll."));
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
        Generate Monthly Payroll
      </h4>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Create payroll lines for active staff using their basic salary.
      </p>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <Label htmlFor="gen-payroll-month">
            Payroll Month<span className="ms-0.5 text-error-500">*</span>
          </Label>
          <input
            id="gen-payroll-month"
            type="month"
            required
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-800 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
          />
        </div>

        <FormSelect
          label="Staff Member (Optional)"
          value={staffId}
          onChange={setStaffId}
          options={staffList.map((s) => ({
            value: String(s.id),
            label: `${s.fullName} (${s.designation})`,
          }))}
          emptyOptionLabel="All active staff"
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300">
          <input
            type="checkbox"
            checked={deductAbsences}
            onChange={(e) => setDeductAbsences(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
          />
          <span>Deduct absent days automatically (basic salary / 30 per absence)</span>
        </label>

        <ModalFooter
          onCancel={onClose}
          submitLabel="Generate Payroll"
          loadingLabel="Generating..."
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default GeneratePayrollModal;
