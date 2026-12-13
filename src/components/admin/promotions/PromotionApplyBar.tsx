import React from "react";
import { CheckLineIcon } from "@/icons";
import Button from "@/components/ui/button/Button";
import { FormDateInput, FormSelect } from "@/components/admin/common";
import type { AcademicSession } from "@/services/admin";

interface PromotionApplyBarProps {
  eligibleTargetSessions: AcademicSession[];
  targetSessionId: string;
  onTargetSessionChange: (value: string) => void;
  promotionDate: string;
  onPromotionDateChange: (value: string) => void;
  needsTargetSession: boolean;
  selectedCount: number;
  isApplying: boolean;
  onApplyClick: () => void;
}

const PromotionApplyBar: React.FC<PromotionApplyBarProps> = ({
  eligibleTargetSessions,
  targetSessionId,
  onTargetSessionChange,
  promotionDate,
  onPromotionDateChange,
  needsTargetSession,
  selectedCount,
  isApplying,
  onApplyClick,
}) => (
  <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-3 dark:border-gray-800 dark:bg-gray-900/40">
    <FormSelect
      label="Target Academic Session"
      required={needsTargetSession}
      value={targetSessionId}
      onChange={onTargetSessionChange}
      options={eligibleTargetSessions.map((s) => ({
        value: String(s.id),
        label: s.name,
      }))}
      emptyOptionLabel={
        eligibleTargetSessions.length ? "Select next session" : "Create a newer session first"
      }
    />

    <FormDateInput
      label="Promotion Date"
      value={promotionDate}
      onChange={onPromotionDateChange}
    />

    <div className="flex items-end">
      <Button
        type="button"
        size="sm"
        className="w-full"
        startIcon={<CheckLineIcon className="h-4 w-4" />}
        onClick={onApplyClick}
        disabled={selectedCount === 0 || isApplying}
      >
        Apply Selected Decisions
      </Button>
    </div>
  </div>
);

export default PromotionApplyBar;
