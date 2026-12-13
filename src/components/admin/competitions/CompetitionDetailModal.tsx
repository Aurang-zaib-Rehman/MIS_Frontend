import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { SecureTextArea } from "@/components/security";
import {
  ApiErrorAlert,
  ConfirmDialog,
  TabSwitch,
  type TabOption,
} from "@/components/admin/common";
import {
  completeCompetition,
  getApiErrorMessage,
  getCompetition,
  getCompetitionResults,
  publishCompetition,
  reopenCompetition,
  startCompetition,
  type CompetitionDetail,
  type CompetitionResultsData,
  type StaffMember,
  type StudentRecord,
} from "@/services/admin";
import CompetitionLifecycleHeader from "./CompetitionLifecycleHeader";
import CompetitionSetupTab from "./CompetitionSetupTab";
import CompetitionParticipantsTab from "./CompetitionParticipantsTab";
import CompetitionResultsSection from "./CompetitionResultsSection";

interface CompetitionDetailModalProps {
  competitionId: number | null;
  staffList: StaffMember[];
  students: StudentRecord[];
  onClose: () => void;
  onUpdated: () => void;
}

type DetailTab = "setup" | "participants" | "results";
const DETAIL_TABS: TabOption<DetailTab>[] = [
  { key: "setup", label: "Criteria & Judges" },
  { key: "participants", label: "Participants" },
  { key: "results", label: "Results" },
];

const CompetitionDetailModal: React.FC<CompetitionDetailModalProps> = ({
  competitionId,
  staffList,
  students,
  onClose,
  onUpdated,
}) => {
  const [tab, setTab] = useState<DetailTab>("setup");
  const [detail, setDetail] = useState<CompetitionDetail | null>(null);
  const [resultsData, setResultsData] = useState<CompetitionResultsData | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isActing, setIsActing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<"start" | "complete" | "publish" | null>(null);
  const [showReopen, setShowReopen] = useState(false);
  const [reopenReason, setReopenReason] = useState("");

  useEffect(() => {
    if (!competitionId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const comp = await getCompetition(competitionId);
        if (!active) return;
        setDetail(comp);
        if (comp.status === "Completed" || comp.status === "Published") {
          const res = await getCompetitionResults(competitionId);
          if (active) setResultsData(res);
        } else {
          setResultsData(null);
        }
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load competition details."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [competitionId, reloadKey]);

  const refresh = () => {
    setReloadKey((k) => k + 1);
    onUpdated();
  };

  const handleConfirmAction = async () => {
    if (!detail || !confirmAction) return;
    setIsActing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res =
        confirmAction === "start"
          ? await startCompetition(detail.id)
          : confirmAction === "complete"
            ? await completeCompetition(detail.id)
            : await publishCompetition(detail.id);
      setSuccessMsg(res.message);
      setConfirmAction(null);
      refresh();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to change competition status."));
    } finally {
      setIsActing(false);
    }
  };

  const handleReopen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    if (reopenReason.trim().length < 5) {
      setErrorMsg("Reason must be at least 5 characters.");
      return;
    }
    setIsActing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await reopenCompetition(detail.id, reopenReason.trim());
      setSuccessMsg(res.message);
      setShowReopen(false);
      setReopenReason("");
      refresh();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to reopen competition."));
    } finally {
      setIsActing(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={Boolean(competitionId)}
        onClose={() => !isActing && onClose()}
        className="max-w-4xl p-6 sm:p-8"
      >
        <CompetitionLifecycleHeader
          detail={detail}
          onStart={() => setConfirmAction("start")}
          onComplete={() => setConfirmAction("complete")}
          onToggleReopen={() => setShowReopen((p) => !p)}
          onPublish={() => setConfirmAction("publish")}
        />

        {errorMsg && (
          <div className="mt-4">
            <ApiErrorAlert error={errorMsg} />
          </div>
        )}
        {successMsg && (
          <div className="mt-4">
            <Alert variant="success" title="Updated" message={successMsg} />
          </div>
        )}

        {showReopen && (
          <form
            onSubmit={handleReopen}
            className="mt-4 rounded-xl border border-warning-200 bg-warning-50/50 p-4 dark:border-warning-500/30 dark:bg-warning-500/10"
          >
            <SecureTextArea
              label="Reopen Reason"
              required
              rows={2}
              maxLength={300}
              value={reopenReason}
              onValueChange={setReopenReason}
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowReopen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isActing}>
                Confirm Reopen
              </Button>
            </div>
          </form>
        )}

        <div className="mt-5">
          <TabSwitch
            tabs={DETAIL_TABS}
            activeKey={tab}
            onChange={setTab}
            ariaLabel="Competition details sections"
            compact
          />
        </div>

        <div className="mt-5 max-h-[55vh] overflow-y-auto pr-1">
          {detail && tab === "setup" && (
            <CompetitionSetupTab
              detail={detail}
              staffList={staffList}
              onRefresh={refresh}
              onSuccess={(m) => {
                setErrorMsg(null);
                setSuccessMsg(m);
              }}
              onError={(m) => {
                setSuccessMsg(null);
                setErrorMsg(m);
              }}
            />
          )}
          {detail && tab === "participants" && (
            <CompetitionParticipantsTab
              detail={detail}
              students={students}
              onRefresh={refresh}
              onSuccess={(m) => {
                setErrorMsg(null);
                setSuccessMsg(m);
              }}
              onError={(m) => {
                setSuccessMsg(null);
                setErrorMsg(m);
              }}
            />
          )}
          {tab === "results" && (
            <CompetitionResultsSection resultsData={resultsData} isLoading={isLoading} />
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        title={
          confirmAction === "start"
            ? "Start Competition"
            : confirmAction === "complete"
              ? "Complete Competition"
              : "Publish Results"
        }
        message={
          confirmAction === "start"
            ? "Lock criteria and judges and allow judges to begin scoring?"
            : confirmAction === "complete"
              ? "Close scoring and compute competition rankings?"
              : "Publish final scores and positions permanently?"
        }
        confirmLabel="Confirm"
        isLoading={isActing}
      />
    </>
  );
};

export default CompetitionDetailModal;
