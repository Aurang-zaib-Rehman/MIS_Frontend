import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import {
  ApiErrorAlert,
  COMPETITION_STATUS_BADGE,
  EmptyState,
} from "@/components/admin/common";
import { formatDisplayDate, getApiErrorMessage } from "@/services/admin";
import {
  getJudgingSheet,
  saveParticipantJudgingMarks,
  type TeacherJudgingParticipant,
  type TeacherJudgingSheet,
} from "@/services/teacher";
import JudgingCriteriaForm, { type JudgingScoreDraft } from "./JudgingCriteriaForm";

interface JudgingSheetModalProps {
  competitionId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

function buildParticipantDraft(
  sheet: TeacherJudgingSheet,
  participant: TeacherJudgingParticipant | undefined,
): Record<number, JudgingScoreDraft> {
  const map: Record<number, JudgingScoreDraft> = {};
  const existing = new Map((participant?.marks ?? []).map((m) => [m.criteriaId, m]));
  for (const c of sheet.criteria) {
    const found = existing.get(c.id);
    map[c.id] = {
      marksGiven: found ? String(found.marksGiven) : "",
      comments: found?.comments ?? "",
    };
  }
  return map;
}

const JudgingSheetModal: React.FC<JudgingSheetModalProps> = ({
  competitionId,
  onClose,
  onSaved,
}) => {
  const [sheet, setSheet] = useState<TeacherJudgingSheet | null>(null);
  const [selectedPid, setSelectedPid] = useState("");
  const [scores, setScores] = useState<Record<number, JudgingScoreDraft>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!competitionId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setLoadError(null);
      setFormError(null);
      setSavedNotice(null);
      try {
        const res = await getJudgingSheet(competitionId);
        if (!active) return;
        setSheet(res);
        const firstTarget = res.participants.find((p) => !p.marked) ?? res.participants[0];
        setSelectedPid(firstTarget ? String(firstTarget.participationId) : "");
        setScores(buildParticipantDraft(res, firstTarget));
      } catch (err: unknown) {
        if (active) setLoadError(err);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [competitionId]);

  if (!competitionId) return null;

  const isOngoing = sheet?.status === "Ongoing";
  const selectedParticipant = sheet?.participants.find(
    (p) => String(p.participationId) === selectedPid,
  );

  const handleSelectParticipant = (pid: string) => {
    setSelectedPid(pid);
    setFormError(null);
    setSavedNotice(null);
    if (sheet) {
      const target = sheet.participants.find((p) => String(p.participationId) === pid);
      setScores(buildParticipantDraft(sheet, target));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheet || !selectedParticipant || !isOngoing) return;
    setFormError(null);
    setSavedNotice(null);

    if (sheet.criteria.length === 0) {
      setFormError("No evaluation criteria are configured for this competition.");
      return;
    }

    const payloadMarks: Array<{ criteriaId: number; marksGiven: number; comments?: string }> = [];
    for (const c of sheet.criteria) {
      const entry = scores[c.id];
      const raw = (entry?.marksGiven ?? "").trim();
      if (raw === "") return setFormError(`Enter marks for ${c.criteriaName}.`);
      const num = Number(raw);
      if (!Number.isFinite(num) || num < 0 || num > c.maxMarks) {
        return setFormError(`${c.criteriaName} marks must be between 0 and ${c.maxMarks}.`);
      }
      const comment = (entry?.comments ?? "").trim();
      payloadMarks.push({
        criteriaId: c.id,
        marksGiven: Math.round(num * 100) / 100,
        comments: comment || undefined,
      });
    }

    setIsSaving(true);
    try {
      const res = await saveParticipantJudgingMarks(
        competitionId,
        selectedParticipant.participationId,
        payloadMarks,
      );
      const refreshed = await getJudgingSheet(competitionId);
      setSheet(refreshed);
      const refreshedPart = refreshed.participants.find(
        (p) => p.participationId === selectedParticipant.participationId,
      );
      setScores(buildParticipantDraft(refreshed, refreshedPart));
      setSavedNotice(
        `${res.message} for ${selectedParticipant.student.fullName} (Total: ${res.data.total}).`,
      );
      onSaved(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save judging marks."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(competitionId)} onClose={onClose} className="max-w-3xl p-6 sm:p-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white/95">
              {sheet ? sheet.title : "Competition Judging Sheet"}
            </h4>
            {sheet && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatDisplayDate(sheet.date)} | Max Marks: {sheet.maxMarks} | Role: {sheet.myRole}
              </p>
            )}
          </div>
          {sheet && (
            <Badge color={COMPETITION_STATUS_BADGE[sheet.status]} size="sm">
              {sheet.status}
            </Badge>
          )}
        </div>

        <ApiErrorAlert error={loadError} title="Unable to load judging sheet" />
        {formError && <Alert variant="error" title="Error" message={formError} />}
        {savedNotice && <Alert variant="success" title="Saved" message={savedNotice} />}

        {isLoading ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading participants and criteria...
          </p>
        ) : sheet && sheet.participants.length === 0 ? (
          <EmptyState
            title="No participants enrolled"
            description="No active participants are registered in this competition."
          />
        ) : sheet && sheet.criteria.length === 0 ? (
          <EmptyState
            title="No evaluation criteria configured"
            description="Ask administration to add judging criteria before entering scores."
          />
        ) : (
          sheet && (
            <JudgingCriteriaForm
              sheet={sheet}
              selectedPid={selectedPid}
              scores={scores}
              isOngoing={isOngoing}
              isSaving={isSaving}
              onSelectParticipant={handleSelectParticipant}
              onChangeScore={(criteriaId, patch) =>
                setScores((prev) => ({
                  ...prev,
                  [criteriaId]: {
                    marksGiven: prev[criteriaId]?.marksGiven ?? "",
                    comments: prev[criteriaId]?.comments ?? "",
                    ...patch,
                  },
                }))
              }
              onSubmit={handleSubmit}
              onClose={onClose}
            />
          )
        )}
      </div>
    </Modal>
  );
};

export default JudgingSheetModal;
