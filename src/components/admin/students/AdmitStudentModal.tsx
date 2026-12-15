import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Checkbox from "@/components/form/input/Checkbox";
import { SecureInput } from "@/components/security";
import { ModalFooter } from "@/components/admin/common";
import {
  createStudent,
  getApiErrorMessage,
  type CreatedAccountSummary,
  type Department,
} from "@/services/admin";
import AdmitStudentFields from "./AdmitStudentFields";
import AdmitGuardianFields from "./AdmitGuardianFields";
import {
  createInitialAdmitValues,
  validateAdmitForm,
  type AdmitFormValues,
} from "./admitStudentValidation";

interface AdmitStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  onAdmitted: (
    message: string,
    created?: { fullName: string; account: CreatedAccountSummary } | null,
  ) => void;
}

const AdmitStudentModal: React.FC<AdmitStudentModalProps> = ({
  isOpen,
  onClose,
  departments,
  onAdmitted,
}) => {
  const [values, setValues] = useState<AdmitFormValues>(() =>
    createInitialAdmitValues(departments[0] ? String(departments[0].id) : ""),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = <K extends keyof AdmitFormValues>(
    key: K,
    val: AdmitFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: val }));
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
    const result = validateAdmitForm(values);
    if (!result.payload) {
      setErrors(result.errors);
      setFormError(Object.values(result.errors)[0]);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createStudent(result.payload);
      const msg = res.guardianReused
        ? `${res.message} Existing guardian linked.`
        : res.message;
      onClose();
      onAdmitted(
        msg,
        res.account
          ? { fullName: res.student.fullName, account: res.account }
          : null,
      );
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to admit student."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-h-[92vh] max-w-3xl overflow-y-auto p-6 sm:p-8"
    >
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          Admit New Student
        </h4>

        {formError && (
          <div className="mt-4">
            <Alert variant="error" title="Validation Error" message={formError} />
          </div>
        )}

        <div className="mt-5 space-y-5">
          <AdmitStudentFields values={values} errors={errors} departments={departments} disabled={isSubmitting} onChange={setField} />
          <AdmitGuardianFields values={values} errors={errors} disabled={isSubmitting} onChange={setField} />

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
            <div className="flex items-center gap-3">
              <Checkbox checked={values.createAccount} onChange={(v) => setField("createAccount", v)} />
              <span className="text-sm font-medium text-gray-800 dark:text-white/90">
                Create Student Portal Login
              </span>
            </div>

            {values.createAccount && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SecureInput label="Login Email" preset="email" required value={values.email} onValueChange={(v) => setField("email", v)} error={errors.email} placeholder="student@madrassa.edu.pk" disabled={isSubmitting} />
                <SecureInput label="Login Password" preset="password" required value={values.password} onValueChange={(v) => setField("password", v)} error={errors.password} hint="Min 8 chars with uppercase, lowercase, and a number" placeholder="Enter initial password" disabled={isSubmitting} />
              </div>
            )}
          </div>
        </div>

        <ModalFooter onCancel={onClose} submitLabel="Complete Admission" loadingLabel="Admitting..." isLoading={isSubmitting} />
      </form>
    </Modal>
  );
};

export default AdmitStudentModal;
