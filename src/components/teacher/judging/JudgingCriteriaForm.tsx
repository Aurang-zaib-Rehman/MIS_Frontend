import React from "react";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { SecureInput } from "@/components/security";
import { FormSelect, ModalFooter } from "@/components/admin/common";
import type { TeacherJudgingSheet } from "@/services/teacher";

export interface JudgingScoreDraft {
  marksGiven: string;
  comments: string;
}

interface JudgingCriteriaFormProps {
  sheet: TeacherJudgingSheet;
  selectedPid: string;
  scores: Record<number, JudgingScoreDraft>;
  isOngoing: boolean;
  isSaving: boolean;
  onSelectParticipant: (pid: string) => void;
  onChangeScore: (criteriaId: number, patch: Partial<JudgingScoreDraft>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

const JudgingCriteriaForm: React.FC<JudgingCriteriaFormProps> = ({
  sheet,
  selectedPid,
  scores,
  isOngoing,
  isSaving,
  onSelectParticipant,
  onChangeScore,
  onSubmit,
  onClose,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormSelect
        label="Select Participant"
        value={selectedPid}
        onChange={onSelectParticipant}
        options={sheet.participants.map((p) => ({
          value: String(p.participationId),
          label: `${p.student.fullName} (${p.student.admissionNo})${p.groupName ? ` - ${p.groupName}` : ""} [${p.marked ? `Marked: ${p.myTotal}` : "Pending"}]`,
        }))}
        disabled={isSaving}
      />

      {!isOngoing && (
        <Alert
          variant="info"
          title="Read-Only Evaluation"
          message="Scores can only be edited while the competition is Ongoing."
        />
      )}

      <div className="max-h-[42vh] space-y-3 overflow-y-auto pr-1">
        {sheet.criteria.map((c) => (
          <div
            key={c.id}
            className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 p-3.5 sm:grid-cols-12 dark:border-gray-800"
          >
            <div className="sm:col-span-4">
              <p className="text-sm font-medium text-gray-900 dark:text-white/90">
                {c.criteriaName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Max marks: {c.maxMarks}
              </p>
            </div>
            <div className="sm:col-span-3">
              <SecureInput
                preset="decimal"
                min={0}
                max={c.maxMarks}
                value={scores[c.id]?.marksGiven ?? ""}
                onValueChange={(val) => onChangeScore(c.id, { marksGiven: val })}
                placeholder={`0-${c.maxMarks}`}
                aria-label={`Score for ${c.criteriaName}`}
                disabled={!isOngoing || isSaving}
                validateOnBlur={false}
              />
            </div>
            <div className="sm:col-span-5">
              <SecureInput
                preset="plainText"
                maxLength={300}
                value={scores[c.id]?.comments ?? ""}
                onValueChange={(val) => onChangeScore(c.id, { comments: val })}
                placeholder="Optional judge comment"
                aria-label={`Comments for ${c.criteriaName}`}
                disabled={!isOngoing || isSaving}
                validateOnBlur={false}
              />
            </div>
          </div>
        ))}
      </div>

      {isOngoing ? (
        <ModalFooter
          onCancel={onClose}
          submitLabel="Save Participant Marks"
          loadingLabel="Saving..."
          isLoading={isSaving}
        />
      ) : (
        <div className="flex justify-end pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      )}
    </form>
  );
};

export default JudgingCriteriaForm;
