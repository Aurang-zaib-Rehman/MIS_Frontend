import React from "react";
import Button from "@/components/ui/button/Button";
import { SecureTextArea } from "@/components/security";

interface PaperSendBackBoxProps {
  reason: string;
  onReasonChange: (value: string) => void;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const PaperSendBackBox: React.FC<PaperSendBackBoxProps> = ({
  reason,
  onReasonChange,
  isSubmitting,
  onCancel,
  onSubmit,
}) => (
  <form
    onSubmit={onSubmit}
    className="mt-4 rounded-xl border border-warning-200 bg-warning-50/50 p-4 dark:border-warning-500/30 dark:bg-warning-500/10"
  >
    <SecureTextArea
      label="Reason for Sending Back"
      required
      rows={2}
      maxLength={300}
      value={reason}
      onValueChange={onReasonChange}
      placeholder="Specify what the teacher needs to review"
    />
    <div className="mt-3 flex justify-end gap-2">
      <Button type="button" variant="outline" size="sm" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? "Sending..." : "Confirm Send Back"}
      </Button>
    </div>
  </form>
);

export default PaperSendBackBox;
