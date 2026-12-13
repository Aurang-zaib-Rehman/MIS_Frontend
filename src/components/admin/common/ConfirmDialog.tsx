import React from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  isLoading?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  isLoading = false,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={() => !isLoading && onClose()}
    className="max-w-md p-6 sm:p-8"
  >
    <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
      {title}
    </h4>
    <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
      {message}
    </p>
    <div className="mt-6 flex items-center justify-end gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClose}
        disabled={isLoading}
      >
        {cancelLabel}
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={onConfirm}
        disabled={isLoading}
        className={
          variant === "danger"
            ? "bg-error-500! hover:bg-error-600!"
            : undefined
        }
      >
        {isLoading ? "Processing..." : confirmLabel}
      </Button>
    </div>
  </Modal>
);

export default ConfirmDialog;
