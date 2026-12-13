import React from "react";
import Button from "@/components/ui/button/Button";

interface ModalFooterProps {
  onCancel: () => void;
  submitLabel: string;
  loadingLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  submitDisabled?: boolean;
  leadingAction?: React.ReactNode;
}

const ModalFooter: React.FC<ModalFooterProps> = ({
  onCancel,
  submitLabel,
  loadingLabel = "Saving...",
  cancelLabel = "Cancel",
  isLoading = false,
  submitDisabled = false,
  leadingAction,
}) => (
  <div
    className={`mt-6 flex flex-wrap items-center gap-3 ${
      leadingAction ? "justify-between" : "justify-end"
    }`}
  >
    {leadingAction && <div>{leadingAction}</div>}
    <div className="flex items-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onCancel}
        disabled={isLoading}
      >
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        size="sm"
        disabled={isLoading || submitDisabled}
      >
        {isLoading ? loadingLabel : submitLabel}
      </Button>
    </div>
  </div>
);

export default ModalFooter;
