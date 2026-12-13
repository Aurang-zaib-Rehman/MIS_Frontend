import React, { useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  ConfirmDialog,
  type AdminTableColumn,
} from "@/components/admin/common";
import SessionFormModal from "@/components/admin/sessions/SessionFormModal";
import { CalenderIcon, CheckCircleIcon, CloseLineIcon, PlusIcon } from "@/icons";
import {
  activateSession,
  closeSession,
  formatDisplayDate,
  getApiErrorMessage,
  listSessions,
  type AcademicSession,
} from "@/services/admin";

const AcademicSessionsPage: React.FC = () => {
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  const createModal = useModal();
  const [pendingAction, setPendingAction] = useState<{
    session: AcademicSession;
    type: "activate" | "close";
  } | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    let active = true;
    listSessions()
      .then((data) => {
        if (active) setSessions(data);
      })
      .catch((err: unknown) => {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load sessions."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const activeSession = sessions.find((s) => s.status === "Active") ?? null;
  const closedCount = sessions.filter((s) => s.status === "Closed").length;

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    setIsActionLoading(true);
    setPageError(null);
    setPageSuccess(null);
    try {
      const res =
        pendingAction.type === "activate"
          ? await activateSession(pendingAction.session.id)
          : await closeSession(pendingAction.session.id);
      setPendingAction(null);
      setPageSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      setPageError(getApiErrorMessage(err, "Failed to update session."));
      setPendingAction(null);
    } finally {
      setIsActionLoading(false);
    }
  };

  const columns: AdminTableColumn<AcademicSession>[] = [
    {
      key: "name",
      header: "Session Name",
      render: (s) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {s.name}
        </span>
      ),
    },
    {
      key: "start",
      header: "Start Date",
      render: (s) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {formatDisplayDate(s.startDate)}
        </span>
      ),
    },
    {
      key: "end",
      header: "End Date",
      render: (s) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {formatDisplayDate(s.endDate)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <Badge size="sm" color={s.status === "Active" ? "success" : "light"}>
          {s.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (s) =>
        s.status === "Closed" ? (
          <Button
            size="sm"
            variant="outline"
            startIcon={<CheckCircleIcon className="size-4 text-success-600" />}
            onClick={() => setPendingAction({ session: s, type: "activate" })}
            className="py-1.5! px-3! text-xs!"
          >
            Activate
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            startIcon={<CloseLineIcon className="size-4 text-gray-500" />}
            onClick={() => setPendingAction({ session: s, type: "close" })}
            className="py-1.5! px-3! text-xs!"
          >
            Close
          </Button>
        ),
    },
  ];

  const confirmMessage = pendingAction
    ? pendingAction.type === "activate"
      ? activeSession
        ? `This will close "${activeSession.name}" and make "${pendingAction.session.name}" active.`
        : `Set "${pendingAction.session.name}" as the active session?`
      : `Mark "${pendingAction.session.name}" as Closed?`
    : "";

  return (
    <div>
      <PageMeta title="Academic Sessions | Madrassa MIS" description="Manage academic sessions." />
      <PageBreadcrumb pageTitle="Academic Sessions" />

      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-theme-xs font-medium uppercase text-gray-500 dark:text-gray-400">
              Active Session
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-xl font-semibold text-gray-800 dark:text-white/90">
                {activeSession ? activeSession.name : "None"}
              </p>
              <Badge color={activeSession ? "success" : "warning"} size="sm">
                {activeSession ? "Active" : "Unset"}
              </Badge>
            </div>
            {activeSession && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {formatDisplayDate(activeSession.startDate)} to{" "}
                {formatDisplayDate(activeSession.endDate)}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-theme-xs font-medium uppercase text-gray-500 dark:text-gray-400">
              Total Sessions
            </p>
            <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
              {sessions.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-theme-xs font-medium uppercase text-gray-500 dark:text-gray-400">
              Closed Sessions
            </p>
            <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
              {closedCount}
            </p>
          </div>
        </div>

        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Academic Years" desc="Manage academic years and active session.">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {sessions.length} total
            </span>
            <Button
              size="sm"
              startIcon={<PlusIcon className="size-4" />}
              onClick={createModal.openModal}
            >
              Create Session
            </Button>
          </div>

          <AdminDataTable
            columns={columns}
            rows={sessions}
            rowKey={(s) => s.id}
            isLoading={isLoading}
            loadingText="Loading sessions..."
            emptyIcon={<CalenderIcon className="size-8" />}
            emptyTitle="No academic sessions"
            emptyDescription="Create a session such as 2026-2027 to get started."
          />
        </ComponentCard>
      </div>

      <SessionFormModal
        key={createModal.isOpen ? "open" : "closed"}
        isOpen={createModal.isOpen}
        onClose={createModal.closeModal}
        hasActiveSession={Boolean(activeSession)}
        onCreated={(msg) => {
          setPageSuccess(msg);
          setRefreshTick((t) => t + 1);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
        title={
          pendingAction?.type === "activate"
            ? `Activate "${pendingAction.session.name}"?`
            : `Close "${pendingAction?.session.name ?? ""}"?`
        }
        message={confirmMessage}
        confirmLabel={
          pendingAction?.type === "activate" ? "Activate" : "Close Session"
        }
        isLoading={isActionLoading}
      />
    </div>
  );
};

export default AcademicSessionsPage;
