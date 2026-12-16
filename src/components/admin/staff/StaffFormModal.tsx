import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Checkbox from "@/components/form/input/Checkbox";
import { SecureInput, SecureTextArea } from "@/components/security";
import { formatPakistaniPhone } from "@/utils/security";
import { FormDateInput, ModalFooter } from "@/components/admin/common";
import {
  createStaff,
  getApiErrorMessage,
  getLocalIsoDate,
  toIsoDateOnly,
  updateStaff,
  type CreatedAccountSummary,
  type StaffMember,
} from "@/services/admin";
import { validateStaffForm, type StaffFormValues } from "./staffValidation";

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingStaff: StaffMember | null;
  onSaved: (
    message: string,
    created?: { fullName: string; account: CreatedAccountSummary } | null,
  ) => void;
}

const StaffFormModal: React.FC<StaffFormModalProps> = ({
  isOpen,
  onClose,
  editingStaff,
  onSaved,
}) => {
  const [form, setForm] = useState<StaffFormValues>({
    fullName: editingStaff?.fullName ?? "",
    cnic: editingStaff?.cnic ?? "",
    contactNumber: editingStaff?.contactNumber
      ? formatPakistaniPhone(editingStaff.contactNumber)
      : "",
    designation: editingStaff?.designation ?? "",
    basicSalary: editingStaff ? String(editingStaff.basicSalary) : "",
    hireDate: editingStaff
      ? toIsoDateOnly(editingStaff.hireDate)
      : getLocalIsoDate(),
    qualification: editingStaff?.qualification ?? "",
    address: editingStaff?.address ?? "",
    createAccount: true,
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = <K extends keyof StaffFormValues>(
    key: K,
    val: StaffFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const result = validateStaffForm(form, Boolean(editingStaff));
    if (!result.payload) {
      setErrors(result.errors);
      setFormError(Object.values(result.errors)[0]);
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingStaff) {
        const res = await updateStaff(editingStaff.id, result.payload);
        onClose();
        onSaved(res.message, null);
      } else {
        const res = await createStaff(result.payload);
        onClose();
        onSaved(
          res.message,
          res.account
            ? { fullName: res.staff.fullName, account: res.account }
            : null,
        );
      }
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save staff member."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-h-[90vh] max-w-2xl overflow-y-auto p-6 sm:p-8"
    >
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {editingStaff ? "Edit Staff Member" : "Add Staff Member"}
        </h4>

        {formError && (
          <div className="mt-4">
            <Alert variant="error" title="Validation Error" message={formError} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SecureInput label="Full Name" preset="personName" required minLength={2} maxLength={150} value={form.fullName} onValueChange={(v) => setField("fullName", v)} error={errors.fullName} placeholder="e.g. Maulana Ahmad Raza" disabled={isSubmitting} />
            <SecureInput label="CNIC" preset="cnic" required value={form.cnic} onValueChange={(v) => setField("cnic", v)} error={errors.cnic} placeholder="17301-1234567-1" disabled={isSubmitting} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SecureInput label="Contact Number" preset="pkPhone" required value={form.contactNumber} onValueChange={(v) => setField("contactNumber", v)} error={errors.contactNumber} placeholder="0300-1234567" disabled={isSubmitting} />
            <SecureInput label="Designation" preset="alphabeticText" required minLength={1} maxLength={100} value={form.designation} onValueChange={(v) => setField("designation", v)} error={errors.designation} placeholder="e.g. Senior Mudarris" disabled={isSubmitting} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SecureInput label="Monthly Salary (PKR)" preset="decimal" min={0} max={99999999.99} value={form.basicSalary} onValueChange={(v) => setField("basicSalary", v)} error={errors.basicSalary} placeholder="45000" disabled={isSubmitting} />
            <FormDateInput label="Hire Date" required value={form.hireDate} onChange={(v) => setField("hireDate", v)} error={errors.hireDate} disabled={isSubmitting} />
          </div>

          <SecureInput label="Qualification (Optional)" preset="alphabeticText" maxLength={200} value={form.qualification} onValueChange={(v) => setField("qualification", v)} error={errors.qualification} placeholder="e.g. Shahadat-ul-Aalamiyyah" disabled={isSubmitting} />
          <SecureTextArea label="Address (Optional)" maxLength={500} rows={2} value={form.address} onValueChange={(v) => setField("address", v)} error={errors.address} placeholder="Residential address..." disabled={isSubmitting} />

          {!editingStaff && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
              <div className="flex items-center gap-3">
                <Checkbox checked={form.createAccount} onChange={(v) => setField("createAccount", v)} />
                <span className="text-sm font-medium text-gray-800 dark:text-white/90">
                  Create Teacher Portal Login
                </span>
              </div>

              {form.createAccount && (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SecureInput label="Login Email" preset="email" required value={form.email} onValueChange={(v) => setField("email", v)} error={errors.email} placeholder="teacher@madrassa.edu.pk" disabled={isSubmitting} />
                  <SecureInput label="Login Password" preset="password" required value={form.password} onValueChange={(v) => setField("password", v)} error={errors.password} hint="Min 8 chars with uppercase, lowercase, and a number" placeholder="Enter initial password" disabled={isSubmitting} />
                </div>
              )}
            </div>
          )}
        </div>

        <ModalFooter onCancel={onClose} submitLabel={editingStaff ? "Save Changes" : "Add Staff"} isLoading={isSubmitting} />
      </form>
    </Modal>
  );
};

export default StaffFormModal;
