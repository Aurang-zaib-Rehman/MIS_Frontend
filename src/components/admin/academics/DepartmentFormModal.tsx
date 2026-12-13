import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { ModalFooter } from "@/components/admin/common";
import {
  createDepartment,
  getApiErrorMessage,
  updateDepartment,
  type Department,
} from "@/services/admin";

interface DepartmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editing: Department | null;
  onSaved: (message: string) => void;
}

const DepartmentFormModal: React.FC<DepartmentFormModalProps> = ({
  isOpen,
  onClose,
  editing,
  onSaved,
}) => {
  const [departmentName, setDepartmentName] = useState(editing?.name ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameCheck = validateAndSanitizeField(departmentName, {
      preset: "plainText",
      required: true,
      minLength: 2,
      maxLength: 100,
      label: "Department Name",
    });
    if (!nameCheck.valid) {
      setFormError(nameCheck.error ?? "Enter a valid department name.");
      return;
    }

    let cleanDesc: string | null = null;
    if (description.trim() !== "") {
      const descCheck = validateAndSanitizeField(description, {
        preset: "multilineText",
        maxLength: 500,
        label: "Description",
      });
      if (!descCheck.valid) {
        setFormError(descCheck.error ?? "Enter a valid description.");
        return;
      }
      cleanDesc = String(descCheck.sanitized);
    }

    setIsSubmitting(true);
    try {
      const payload = {
        departmentName: String(nameCheck.sanitized),
        description: cleanDesc,
      };
      const res = editing
        ? await updateDepartment(editing.id, payload)
        : await createDepartment(payload);
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save department."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {editing ? "Edit Department" : "Add Department"}
        </h4>

        {formError && (
          <div className="mt-4">
            <Alert variant="error" title="Validation Error" message={formError} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          <SecureInput
            label="Department Name"
            preset="plainText"
            required
            minLength={2}
            maxLength={100}
            value={departmentName}
            onValueChange={(val) => {
              setDepartmentName(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. Dars-e-Nizami"
            disabled={isSubmitting}
          />

          <SecureTextArea
            label="Description (Optional)"
            maxLength={500}
            rows={3}
            value={description}
            onValueChange={(val) => {
              setDescription(val);
              if (formError) setFormError(null);
            }}
            placeholder="Brief curriculum summary..."
            disabled={isSubmitting}
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel={editing ? "Save Changes" : "Create Department"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default DepartmentFormModal;
