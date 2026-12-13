import React, { useEffect, useMemo, useState } from "react";
import { CheckLineIcon, SparkIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  ConfirmDialog,
  FormDateInput,
  FormSelect,
} from "@/components/admin/common";
import {
  applyPromotions,
  getApiErrorMessage,
  getPromotionCandidates,
  listDarjas,
  listSessions,
  toIsoDateOnly,
  type AcademicSession,
  type Darja,
  type PromotionAction,
  type PromotionCandidatesResponse,
} from "@/services/admin";
import PromotionCandidatesTable from "@/components/admin/promotions/PromotionCandidatesTable";

const PromotionsPage: React.FC = () => {
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [darjaId, setDarjaId] = useState("");
  const [targetSessionId, setTargetSessionId] = useState("");
  const [promotionDate, setPromotionDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );

  const [candidatesData, setCandidatesData] = useState<PromotionCandidatesResponse | null>(null);
  const [decisions, setDecisions] = useState<Record<number, PromotionAction | "">>({});
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadLookups = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const [sessionRows, darjaRows] = await Promise.all([listSessions(), listDarjas()]);
        if (!active) return;
        setSessions(sessionRows);
        setDarjas(darjaRows);
        const activeSession = sessionRows.find((s) => s.status === "Active") ?? sessionRows[0];
        if (activeSession) setSessionId(String(activeSession.id));
        if (darjaRows[0]) setDarjaId(String(darjaRows[0].id));
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load sessions and Darjas."));
      }
    };
    void loadLookups();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!darjaId) return;
    let active = true;
    const loadCandidates = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await getPromotionCandidates({
          darjaId: Number(darjaId),
          sessionId: sessionId ? Number(sessionId) : undefined,
        });
        if (!active) return;
        setCandidatesData(res);
        setDecisions({});
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load promotion candidates."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void loadCandidates();
    return () => {
      active = false;
    };
  }, [darjaId, sessionId, reloadKey]);

  const sourceSession = useMemo(
    () => sessions.find((s) => String(s.id) === sessionId) ?? null,
    [sessions, sessionId],
  );

  const eligibleTargetSessions = useMemo(() => {
    if (!sourceSession) return [];
    const sourceStart = toIsoDateOnly(sourceSession.startDate);
    return sessions.filter((s) => toIsoDateOnly(s.startDate) > sourceStart);
  }, [sessions, sourceSession]);

  const selectedDecisions = useMemo(
    () =>
      Object.entries(decisions)
        .filter(([, action]) => action !== "")
        .map(([studentId, action]) => ({
          studentId: Number(studentId),
          action: action as PromotionAction,
        })),
    [decisions],
  );

  const needsTargetSession = selectedDecisions.some(
    (d) => d.action === "Promote" || d.action === "Retain",
  );

  const handleApplySuggestions = () => {
    if (!candidatesData) return;
    const next: Record<number, PromotionAction | ""> = {};
    for (const c of candidatesData.data) {
      if (c.suggestion) next[c.studentId] = c.suggestion;
    }
    setDecisions(next);
  };

  const handleOpenConfirm = () => {
    setErrorMsg(null);
    if (selectedDecisions.length === 0) {
      setErrorMsg("Select at least one student decision before applying.");
      return;
    }
    if (needsTargetSession && !targetSessionId) {
      setErrorMsg("Select a Target Academic Session for promoted or retained students.");
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleConfirmApply = async () => {
    if (!candidatesData) return;
    setIsApplying(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await applyPromotions({
        sessionId: candidatesData.session.id,
        darjaId: candidatesData.darja.id,
        targetSessionId: needsTargetSession ? Number(targetSessionId) : undefined,
        promotionDate: promotionDate || undefined,
        decisions: selectedDecisions,
      });
      setSuccessMsg(
        `${res.message} (Promoted: ${res.summary.promoted}, Retained: ${res.summary.retained}, Graduated: ${res.summary.graduated})`,
      );
      setIsConfirmOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to apply promotions."));
    } finally {
      setIsApplying(false);
    }
  };

  const counts = useMemo(() => {
    let promote = 0;
    let retain = 0;
    let graduate = 0;
    for (const d of selectedDecisions) {
      if (d.action === "Promote") promote += 1;
      else if (d.action === "Retain") retain += 1;
      else if (d.action === "Graduate") graduate += 1;
    }
    return { promote, retain, graduate };
  }, [selectedDecisions]);

  return (
    <>
      <PageMeta
        title="Annual Promotions | Madrassa MIS"
        description="Review attendance and annual exam results to promote, retain, or graduate students."
      />
      <PageBreadcrumb pageTitle="Annual Promotions" />

      <div className="space-y-6">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}
        {successMsg && <Alert variant="success" title="Promotions Applied" message={successMsg} />}

        <ComponentCard title="Promotion Candidates">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-2/3">
              <FormSelect
                label="Current Session"
                value={sessionId}
                onChange={(v) => {
                  setSessionId(v);
                  setTargetSessionId("");
                }}
                options={sessions.map((s) => ({
                  value: String(s.id),
                  label: `${s.name}${s.status === "Active" ? " (Active)" : ""}`,
                }))}
                emptyOptionLabel="Select session"
              />
              <FormSelect
                label="Darja"
                value={darjaId}
                onChange={setDarjaId}
                options={darjas.map((d) => ({ value: String(d.id), label: d.name }))}
                emptyOptionLabel="Select Darja"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              startIcon={<SparkIcon className="h-4 w-4" />}
              onClick={handleApplySuggestions}
              disabled={!candidatesData || candidatesData.data.length === 0}
            >
              Apply Suggested Decisions
            </Button>
          </div>

          {candidatesData && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm dark:border-gray-800 dark:bg-gray-900/40">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Progression Path:
              </span>
              {candidatesData.nextDarja ? (
                <Badge color="info" size="sm">
                  {candidatesData.darja.name} to {candidatesData.nextDarja.name}
                </Badge>
              ) : (
                <Badge color="success" size="sm">
                  Final Darja (Graduation eligible)
                </Badge>
              )}
              <span className="ms-auto text-xs text-gray-500 dark:text-gray-400">
                Selected: {selectedDecisions.length} of {candidatesData.data.length}
              </span>
            </div>
          )}

          <PromotionCandidatesTable
            candidates={candidatesData?.data ?? []}
            hasNextDarja={Boolean(candidatesData?.nextDarja)}
            decisions={decisions}
            isLoading={isLoading}
            onDecisionChange={(studentId, action) =>
              setDecisions((prev) => ({ ...prev, [studentId]: action }))
            }
          />

          {candidatesData && candidatesData.data.length > 0 && (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-3 dark:border-gray-800 dark:bg-gray-900/40">
              <FormSelect
                label="Target Academic Session"
                required={needsTargetSession}
                value={targetSessionId}
                onChange={setTargetSessionId}
                options={eligibleTargetSessions.map((s) => ({
                  value: String(s.id),
                  label: s.name,
                }))}
                emptyOptionLabel={
                  eligibleTargetSessions.length
                    ? "Select next session"
                    : "Create a newer session first"
                }
              />

              <FormDateInput
                label="Promotion Date"
                value={promotionDate}
                onChange={setPromotionDate}
              />

              <div className="flex items-end">
                <Button
                  type="button"
                  size="sm"
                  className="w-full"
                  startIcon={<CheckLineIcon className="h-4 w-4" />}
                  onClick={handleOpenConfirm}
                  disabled={selectedDecisions.length === 0 || isApplying}
                >
                  Apply Selected Decisions
                </Button>
              </div>
            </div>
          )}
        </ComponentCard>
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmApply}
        title="Confirm Annual Promotions"
        message={`Apply ${selectedDecisions.length} decision(s): ${counts.promote} Promote, ${counts.retain} Retain, ${counts.graduate} Graduate?`}
        confirmLabel="Apply Promotions"
        isLoading={isApplying}
      />
    </>
  );
};

export default PromotionsPage;
