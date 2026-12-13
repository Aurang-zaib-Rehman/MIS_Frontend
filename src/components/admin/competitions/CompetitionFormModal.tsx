import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createCompetition,
  getApiErrorMessage,
  SCORING_POLICIES,
  toIsoDateOnly,
  updateCompetition,
  type CompetitionRecord,
  type ScoringPolicy,
} from "@/services/admin";

interface CompetitionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCompetition: CompetitionRecord | null;
  onSaved: (message: string) => void;
}

const CompetitionFormModal: React.FC<CompetitionFormModalProps> = ({
  isOpen,
  onClose,
  editingCompetition,
  onSaved,
}) => {
  const [title, setTitle] = useState("");
  const [competitionDate, setCompetitionDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [maxMarks, setMaxMarks] = useState("100");
  const [scoringPolicy, setScoringPolicy] = useState<ScoringPolicy>("Average");
  const [levelCategory, setLevelCategory] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setFormError(null);
      if (editingCompetition) {
        setTitle(editingCompetition.title);
        setCompetitionDate(toIsoDateOnly(editingCompetition.date));
        setMaxMarks(String(editingCompetition.maxMarks));
        setScoringPolicy(editingCompetition.scoringPolicy);
        setLevelCategory(editingCompetition.levelCategory ?? "");
      } else {
        setTitle("");
        setCompetitionDate(new Date().toISOString().slice(0, 10));
        setMaxMarks("100");
        setScoringPolicy("Average");
        setLevelCategory("");
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, editingCompetition]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedMarks = Number(maxMarks);
    if (title.trim().length < 3) {
      setFormError("Competition title must be at least 3 characters.");
      return;
    }
    if (!Number.isFinite(parsedMarks) || parsedMarks <= 0) {
      setFormError("Max marks must be greater than 0.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        competitionDate,
        maxMarks: parsedMarks,
        scoringPolicy,
        levelCategory: levelCategory.trim() || null,
      };
      const res = editingCompetition
        ? await updateCompetition(editingCompetition.id, payload)
        : await createCompetition(payload);
      onSaved(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save competition."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-lg p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        {editingCompetition ? "Edit Competition" : "Create Competition"}
      </h4>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <SecureInput
          label="Competition Title"
          preset="plainText"
          maxLength={200}
          required
          value={title}
          onValueChange={setTitle}
          placeholder="e.g. Annual Qirat Competition 2026"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormDateInput
            label="Competition Date"
            required
            value={competitionDate}
            onChange={setCompetitionDate}
          />
          <SecureInput
            label="Max Marks"
            preset="decimal"
            required
            value={maxMarks}
            onValueChange={setMaxMarks}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelect
            label="Scoring Policy"
            required
            value={scoringPolicy}
            onChange={(v) => setScoringPolicy(v as ScoringPolicy)}
            options={SCORING_POLICIES.map((p) => ({ value: p, label: p }))}
          />
          <SecureInput
            label="Category / Level (Optional)"
            preset="plainText"
            maxLength={50}
            value={levelCategory}
            onValueChange={setLevelCategory}
            placeholder="e.g. Senior Hifz"
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel={editingCompetition ? "Save Changes" : "Create Competition"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default CompetitionFormModal;
