import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createCourse,
  getApiErrorMessage,
  updateCourse,
  type Course,
  type Darja,
} from "@/services/admin";

interface CourseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editing: Course | null;
  darjas: Darja[];
  defaultDarjaId?: string;
  onSaved: (message: string) => void;
}

const CourseFormModal: React.FC<CourseFormModalProps> = ({
  isOpen,
  onClose,
  editing,
  darjas,
  defaultDarjaId,
  onSaved,
}) => {
  const [darjaId, setDarjaId] = useState(
    editing
      ? String(editing.darjaId)
      : defaultDarjaId || (darjas[0] ? String(darjas[0].id) : ""),
  );
  const [subjectTitle, setSubjectTitle] = useState(editing?.subjectTitle ?? "");
  const [creditHours, setCreditHours] = useState(
    editing?.creditHours !== null && editing?.creditHours !== undefined
      ? String(editing.creditHours)
      : "",
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const darjaOptions = darjas.map((d) => ({
    value: String(d.id),
    label: `${d.departmentName} / ${d.name} (Level ${d.levelOrder})`,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!editing && !darjaId) {
      setFormError("Select a Darja.");
      return;
    }

    const titleCheck = validateAndSanitizeField(subjectTitle, {
      preset: "plainText",
      required: true,
      minLength: 2,
      maxLength: 150,
      label: "Subject Title",
    });
    if (!titleCheck.valid) {
      setFormError(titleCheck.error ?? "Enter a valid subject title.");
      return;
    }

    let parsedCredit: number | null = null;
    if (creditHours.trim() !== "") {
      const creditCheck = validateAndSanitizeField(creditHours, {
        preset: "decimal",
        min: 0.1,
        max: 99.9,
        label: "Credit Hours",
      });
      if (!creditCheck.valid) {
        setFormError(creditCheck.error ?? "Credit hours must be 0.1 to 99.9.");
        return;
      }
      const num = Number(creditCheck.sanitized);
      if (Math.abs(Math.round(num * 10) - num * 10) > 1e-9) {
        setFormError("Use at most one decimal place (e.g. 3.5).");
        return;
      }
      parsedCredit = num;
    }

    setIsSubmitting(true);
    try {
      const res = editing
        ? await updateCourse(editing.id, {
            subjectTitle: String(titleCheck.sanitized),
            creditHours: parsedCredit,
          })
        : await createCourse({
            darjaId: Number(darjaId),
            subjectTitle: String(titleCheck.sanitized),
            creditHours: parsedCredit,
          });
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save subject."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {editing ? "Edit Subject" : "Add Subject"}
        </h4>
        {editing && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Darja: {editing.darjaName}
          </p>
        )}

        {formError && (
          <div className="mt-4">
            <Alert variant="error" title="Validation Error" message={formError} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          {!editing && (
            <FormSelect
              label="Darja"
              required
              value={darjaId}
              onChange={(val) => {
                setDarjaId(val);
                if (formError) setFormError(null);
              }}
              options={darjaOptions}
              emptyOptionLabel="Select Darja"
              disabled={isSubmitting}
            />
          )}

          <SecureInput
            label="Subject Title"
            preset="plainText"
            required
            minLength={2}
            maxLength={150}
            value={subjectTitle}
            onValueChange={(val) => {
              setSubjectTitle(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. Tafseer-ul-Quran"
            disabled={isSubmitting}
          />

          <SecureInput
            label="Credit Hours (Optional)"
            preset="decimal"
            min={0.1}
            max={99.9}
            value={creditHours}
            onValueChange={(val) => {
              setCreditHours(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. 3.0"
            disabled={isSubmitting}
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel={editing ? "Save Changes" : "Create Subject"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default CourseFormModal;
