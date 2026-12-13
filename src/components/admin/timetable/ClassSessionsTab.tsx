import React, { useEffect, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  CLASS_SESSION_BADGE,
  ConfirmDialog,
  FormDateInput,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { CalenderIcon, CloseLineIcon, PlusIcon } from "@/icons";
import {
  CLASS_SESSION_STATUSES,
  cancelClassSession,
  formatDisplayDate,
  getApiErrorMessage,
  listClassSessions,
  type AcademicSession,
  type ClassSessionRecord,
  type ClassSessionStatus,
  type Darja,
  type PaginationMeta,
  type StaffMember,
} from "@/services/admin";
import GenerateSessionsModal from "./GenerateSessionsModal";

const STATUS_OPTIONS = CLASS_SESSION_STATUSES.map((s) => ({ value: s, label: s }));

interface ClassSessionsTabProps {
  sessions: AcademicSession[];
  darjas: Darja[];
  teachers: StaffMember[];
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

const ClassSessionsTab: React.FC<ClassSessionsTabProps> = ({
  sessions,
  darjas,
  teachers,
  onSuccess,
  onError,
}) => {
  const [rows, setRows] = useState<ClassSessionRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1, limit: 20, total: 0, totalPages: 1,
  });
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [darjaFilter, setDarjaFilter] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const genModal = useModal();
  const [cancelling, setCancelling] = useState<ClassSessionRecord | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const res = await listClassSessions({
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          darjaId: darjaFilter ? Number(darjaFilter) : undefined,
          staffId: teacherFilter ? Number(teacherFilter) : undefined,
          status: (statusFilter as ClassSessionStatus) || undefined,
          page,
          limit: 20,
        });
        if (active) {
          setRows(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) onError(getApiErrorMessage(err, "Failed to load classes."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [fromDate, toDate, darjaFilter, teacherFilter, statusFilter, page, refreshTick, onError]);

  const handleCancel = async () => {
    if (!cancelling) return;
    setIsCancelling(true);
    try {
      const res = await cancelClassSession(cancelling.id);
      setCancelling(null);
      onSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to cancel class."));
      setCancelling(null);
    } finally {
      setIsCancelling(false);
    }
  };

  const columns: AdminTableColumn<ClassSessionRecord>[] = [
    {
      key: "date",
      header: "Date & Time",
      render: (c) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">
            {formatDisplayDate(c.date)} ({c.dayName})
          </div>
          <div className="font-mono text-xs text-gray-500 dark:text-gray-400">
            P{c.periodNumber} / {c.startTime} to {c.endTime}
          </div>
        </div>
      ),
    },
    {
      key: "subject",
      header: "Subject / Darja",
      render: (c) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{c.subject.title}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{c.darja.name}</div>
        </div>
      ),
    },
    {
      key: "teacher",
      header: "Teacher / Room",
      render: (c) => (
        <div className="text-xs text-gray-600 dark:text-gray-300">
          <div>{c.teacher.fullName}</div>
          <div className="text-gray-500 dark:text-gray-400">{c.room.name}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (c) => <Badge size="sm" color={CLASS_SESSION_BADGE[c.status]}>{c.status}</Badge>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (c) =>
        c.status === "Scheduled" ? (
          <Button size="sm" variant="outline" startIcon={<CloseLineIcon className="size-3.5 text-error-500" />} onClick={() => setCancelling(c)} className="py-1.5! px-3! text-xs! text-error-600! dark:text-error-400!">
            Cancel
          </Button>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <FormDateInput ariaLabel="From date" value={fromDate} onChange={(v) => { setFromDate(v); setPage(1); }} containerClassName="w-36" />
          <FormDateInput ariaLabel="To date" value={toDate} onChange={(v) => { setToDate(v); setPage(1); }} containerClassName="w-36" />
          <FormSelect ariaLabel="Filter by Darja" value={darjaFilter} onChange={(v) => { setDarjaFilter(v); setPage(1); }} options={darjas.map((d) => ({ value: String(d.id), label: d.name }))} emptyOptionLabel="All Darjas" containerClassName="w-40" />
          <FormSelect ariaLabel="Filter by teacher" value={teacherFilter} onChange={(v) => { setTeacherFilter(v); setPage(1); }} options={teachers.map((t) => ({ value: String(t.id), label: t.fullName }))} emptyOptionLabel="All Teachers" containerClassName="w-44" />
          <FormSelect ariaLabel="Filter by status" value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} options={STATUS_OPTIONS} emptyOptionLabel="All Statuses" containerClassName="w-36" />
        </div>

        <Button size="sm" startIcon={<PlusIcon className="size-4" />} onClick={genModal.openModal}>
          Generate Classes
        </Button>
      </div>

      <AdminDataTable columns={columns} rows={rows} rowKey={(c) => c.id} isLoading={isLoading} loadingText="Loading classes..." emptyIcon={<CalenderIcon className="size-8" />} emptyTitle="No dated classes found" emptyDescription="Generate classes from your active weekly timetable." pagination={pagination} onPageChange={setPage} itemLabel="classes" />

      <GenerateSessionsModal
        key={genModal.isOpen ? "open" : "closed"}
        isOpen={genModal.isOpen}
        onClose={genModal.closeModal}
        sessions={sessions}
        darjas={darjas}
        onGenerated={(msg) => { onSuccess(msg); setRefreshTick((t) => t + 1); }}
      />

      <ConfirmDialog
        isOpen={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        onConfirm={handleCancel}
        title="Cancel Class Session?"
        message={`Cancel ${cancelling?.subject.title ?? ""} on ${formatDisplayDate(cancelling?.date)}?`}
        confirmLabel="Cancel Class"
        variant="danger"
        isLoading={isCancelling}
      />
    </div>
  );
};

export default ClassSessionsTab;
