import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createDarja,
  getApiErrorMessage,
  updateDarja,
  type Darja,
  type Department,
} from "@/services/admin";

interface DarjaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editing: Darja | null;
  departments: Department[];
  defaultDepartmentId?: string;
  onSaved: (message: string) => void;
}

const DarjaFormModal: React.FC<DarjaFormModalProps> = ({
  isOpen,
  onClose,
  editing,
  departments,
  defaultDepartmentId,
  onSaved,
}) => {
  const [departmentId, setDepartmentId] = useState(
    editing
      ? String(editing.departmentId)
      : defaultDepartmentId || (departments[0] ? String(departments[0].id) : ""),
  );
  const [darjaName, setDarjaName] = useState(editing?.name ?? "");
  const [levelOrder, setLevelOrder] = useState(
    editing ? String(editing.levelOrder) : "1",
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deptOptions = departments.map((d) => ({
    value: String(d.id),
    label: d.name,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!editing && !departmentId) {
      setFormError("Select a department.");
      return;
    }

    const nameCheck = validateAndSanitizeField(darjaName, {
      preset: "plainText",
      required: true,
      minLength: 1,
      maxLength: 100,
      label: "Darja Name",
    });
    if (!nameCheck.valid) {
      setFormError(nameCheck.error ?? "Enter a valid Darja name.");
      return;
    }

    const levelCheck = validateAndSanitizeField(levelOrder, {
      preset: "numeric",
      required: true,
      min: 1,
      max: 99,
      label: "Level Order",
    });
    if (!levelCheck.valid) {
      setFormError(levelCheck.error ?? "Level order must be 1 to 99.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = editing
        ? await updateDarja(editing.id, {
            darjaName: String(nameCheck.sanitized),
            levelOrder: Number(levelCheck.sanitized),
          })
        : await createDarja({
            departmentId: Number(departmentId),
            darjaName: String(nameCheck.sanitized),
            levelOrder: Number(levelCheck.sanitized),
          });
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save Darja."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {editing ? "Edit Darja" : "Add Darja"}
        </h4>
        {editing && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Department: {editing.departmentName}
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
              label="Department"
              required
              value={departmentId}
              onChange={(val) => {
                setDepartmentId(val);
                if (formError) setFormError(null);
              }}
              options={deptOptions}
              emptyOptionLabel="Select department"
              disabled={isSubmitting}
            />
          )}

          <SecureInput
            label="Darja Name"
            preset="plainText"
            required
            minLength={1}
            maxLength={100}
            value={darjaName}
            onValueChange={(val) => {
              setDarjaName(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. Darja Oola"
            disabled={isSubmitting}
          />

          <SecureInput
            label="Level Order (1-99)"
            preset="numeric"
            required
            min={1}
            max={99}
            value={levelOrder}
            onValueChange={(val) => {
              setLevelOrder(val);
              if (formError) setFormError(null);
            }}
            placeholder="1"
            hint="Promotion order from lowest (1) to highest (99)."
            disabled={isSubmitting}
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel={editing ? "Save Changes" : "Create Darja"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default DarjaFormModal;
