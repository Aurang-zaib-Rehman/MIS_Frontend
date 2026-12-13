import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createFeeStructure,
  getApiErrorMessage,
  type Darja,
  type Department,
} from "@/services/admin";

interface FeeStructureFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  darjas: Darja[];
  onSaved: (message: string) => void;
}

const FeeStructureFormModal: React.FC<FeeStructureFormModalProps> = ({
  isOpen,
  onClose,
  departments,
  darjas,
  onSaved,
}) => {
  const [level, setLevel] = useState<"Darja" | "Department">("Darja");
  const [darjaId, setDarjaId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [amount, setAmount] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [effectiveTo, setEffectiveTo] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setLevel("Darja");
      setDarjaId(darjas[0] ? String(darjas[0].id) : "");
      setDepartmentId(departments[0] ? String(departments[0].id) : "");
      setAmount("");
      setEffectiveFrom(new Date().toISOString().slice(0, 10));
      setEffectiveTo("");
      setDescription("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, darjas, departments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError("Amount must be greater than 0.");
      return;
    }
    if (level === "Darja" && !darjaId) {
      setFormError("Please select a Darja.");
      return;
    }
    if (level === "Department" && !departmentId) {
      setFormError("Please select a Department.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await createFeeStructure({
        ...(level === "Darja"
          ? { darjaId: Number(darjaId) }
          : { departmentId: Number(departmentId) }),
        amount: parsedAmount,
        effectiveFrom,
        effectiveTo: effectiveTo || null,
        description: description.trim() || null,
      });
      onSaved(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save fee structure."));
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
        Add Fee Structure
      </h4>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Set a monthly fee rate at the Darja or Department level.
      </p>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelect
            label="Applies To"
            required
            value={level}
            onChange={(v) => setLevel(v as "Darja" | "Department")}
            options={[
              { value: "Darja", label: "Specific Darja" },
              { value: "Department", label: "Whole Department" },
            ]}
          />

          {level === "Darja" ? (
            <FormSelect
              label="Darja"
              required
              value={darjaId}
              onChange={setDarjaId}
              options={darjas.map((d) => ({ value: String(d.id), label: d.name }))}
              emptyOptionLabel="Select Darja"
            />
          ) : (
            <FormSelect
              label="Department"
              required
              value={departmentId}
              onChange={setDepartmentId}
              options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
              emptyOptionLabel="Select Department"
            />
          )}
        </div>

        <SecureInput
          label="Monthly Amount (PKR)"
          preset="decimal"
          required
          value={amount}
          onValueChange={setAmount}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormDateInput
            label="Effective From"
            required
            value={effectiveFrom}
            onChange={setEffectiveFrom}
          />
          <FormDateInput
            label="Effective To (Optional)"
            min={effectiveFrom || undefined}
            value={effectiveTo}
            onChange={setEffectiveTo}
          />
        </div>

        <SecureTextArea
          label="Description (Optional)"
          rows={2}
          maxLength={300}
          value={description}
          onValueChange={setDescription}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Create Fee Rate"
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default FeeStructureFormModal;
