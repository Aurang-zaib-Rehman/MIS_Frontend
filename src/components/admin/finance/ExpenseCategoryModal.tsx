import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { ModalFooter } from "@/components/admin/common";
import {
  createExpenseCategory,
  getApiErrorMessage,
  updateExpenseCategory,
  type ExpenseCategoryRecord,
} from "@/services/admin";

interface ExpenseCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: ExpenseCategoryRecord | null;
  onSaved: (message: string) => void;
}

const ExpenseCategoryModal: React.FC<ExpenseCategoryModalProps> = ({
  isOpen,
  onClose,
  editingCategory,
  onSaved,
}) => {
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setFormError(null);
      setCategoryName(editingCategory?.categoryName ?? "");
      setDescription(editingCategory?.description ?? "");
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, editingCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (categoryName.trim().length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        categoryName: categoryName.trim(),
        description: description.trim() || null,
      };
      const res = editingCategory
        ? await updateExpenseCategory(editingCategory.id, payload)
        : await createExpenseCategory(payload);
      onSaved(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save category."));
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
        {editingCategory ? "Edit Expense Category" : "Add Expense Category"}
      </h4>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <SecureInput
          label="Category Name"
          preset="plainText"
          maxLength={100}
          required
          value={categoryName}
          onValueChange={setCategoryName}
          placeholder="e.g. Utilities, Kitchen, Maintenance"
        />

        <SecureTextArea
          label="Description (Optional)"
          rows={2}
          maxLength={300}
          value={description}
          onValueChange={setDescription}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel={editingCategory ? "Save Changes" : "Create Category"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default ExpenseCategoryModal;
