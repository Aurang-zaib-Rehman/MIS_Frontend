import React, { useEffect, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  CLASS_SESSION_BADGE,
  FormDateInput,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { CalenderIcon, CheckLineIcon } from "@/icons";
import {
  CLASS_SESSION_STATUSES,
  formatDisplayDate,
  getApiErrorMessage,
  listClassSessions,
  type ClassSessionRecord,
  type ClassSessionStatus,
  type Darja,
  type PaginationMeta,
} from "@/services/admin";
import ClassAttendanceModal from "./ClassAttendanceModal";

const STATUS_OPTIONS = CLASS_SESSION_STATUSES.map((s) => ({ value: s, label: s }));

interface StudentClassAttendanceTabProps {
  darjas: Darja[];
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

const StudentClassAttendanceTab: React.FC<StudentClassAttendanceTabProps> = ({
  darjas,
  onSuccess,
  onError,
}) => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [darjaFilter, setDarjaFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [rows, setRows] = useState<ClassSessionRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1, limit: 20, total: 0, totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [activeClassId, setActiveClassId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const res = await listClassSessions({
          fromDate: date || undefined,
          toDate: date || undefined,
          darjaId: darjaFilter ? Number(darjaFilter) : undefined,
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
  }, [date, darjaFilter, statusFilter, page, refreshTick, onError]);

  const columns: AdminTableColumn<ClassSessionRecord>[] = [
    {
      key: "time",
      header: "Date & Time",
      render: (c) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{formatDisplayDate(c.date)}</div>
          <div className="font-mono text-xs text-gray-500 dark:text-gray-400">P{c.periodNumber} / {c.startTime} to {c.endTime}</div>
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
      key: "action",
      header: "Attendance",
      align: "end",
      render: (c) =>
        c.status !== "Cancelled" ? (
          <Button size="sm" variant="outline" startIcon={<CheckLineIcon className="size-3.5 text-brand-500" />} onClick={() => setActiveClassId(c.id)} className="py-1.5! px-3! text-xs!">
            {c.status === "Held" ? "View / Edit" : "Mark"}
          </Button>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <FormDateInput ariaLabel="Class date" value={date} onChange={(v) => { setDate(v); setPage(1); }} allowClear containerClassName="w-48" />
        <FormSelect ariaLabel="Filter by Darja" value={darjaFilter} onChange={(v) => { setDarjaFilter(v); setPage(1); }} options={darjas.map((d) => ({ value: String(d.id), label: d.name }))} emptyOptionLabel="All Darjas" containerClassName="w-44" />
        <FormSelect ariaLabel="Filter by status" value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} options={STATUS_OPTIONS} emptyOptionLabel="All Statuses" containerClassName="w-36" />
      </div>

      <AdminDataTable columns={columns} rows={rows} rowKey={(c) => c.id} isLoading={isLoading} loadingText="Loading classes..." emptyIcon={<CalenderIcon className="size-8" />} emptyTitle="No classes scheduled for this filter" emptyDescription="Generate classes under Timetable & Sessions or pick another date." pagination={pagination} onPageChange={setPage} itemLabel="classes" />

      <ClassAttendanceModal
        key={activeClassId ?? "closed"}
        classSessionId={activeClassId}
        onClose={() => setActiveClassId(null)}
        onUpdated={(msg) => {
          onSuccess(msg);
          setRefreshTick((t) => t + 1);
        }}
      />
    </div>
  );
};

export default StudentClassAttendanceTab;
