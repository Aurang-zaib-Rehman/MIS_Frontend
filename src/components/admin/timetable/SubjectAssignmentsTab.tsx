import React, { useEffect, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  ConfirmDialog,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { CloseLineIcon, PlusIcon, TaskIcon } from "@/icons";
import {
  endAssignment,
  formatDisplayDate,
  getApiErrorMessage,
  listAssignments,
  type AcademicSession,
  type Course,
  type Darja,
  type PaginationMeta,
  type StaffMember,
  type SubjectAssignment,
} from "@/services/admin";
import AssignSubjectModal from "./AssignSubjectModal";

const STATUS_OPTIONS = [
  { value: "true", label: "Active" },
  { value: "false", label: "Ended" },
];

interface SubjectAssignmentsTabProps {
  sessions: AcademicSession[];
  darjas: Darja[];
  courses: Course[];
  teachers: StaffMember[];
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

const SubjectAssignmentsTab: React.FC<SubjectAssignmentsTabProps> = ({
  sessions,
  darjas,
  courses,
  teachers,
  onSuccess,
  onError,
}) => {
  const [rows, setRows] = useState<SubjectAssignment[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1, limit: 15, total: 0, totalPages: 1,
  });
  const [sessionFilter, setSessionFilter] = useState("");
  const [darjaFilter, setDarjaFilter] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("true");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const assignModal = useModal();
  const [endingItem, setEndingItem] = useState<SubjectAssignment | null>(null);
  const [isEnding, setIsEnding] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const res = await listAssignments({
          sessionId: sessionFilter ? Number(sessionFilter) : undefined,
          darjaId: darjaFilter ? Number(darjaFilter) : undefined,
          staffId: teacherFilter ? Number(teacherFilter) : undefined,
          active: activeFilter ? activeFilter === "true" : undefined,
          page,
          limit: 15,
        });
        if (active) {
          setRows(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) onError(getApiErrorMessage(err, "Failed to load assignments."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [sessionFilter, darjaFilter, teacherFilter, activeFilter, page, refreshTick, onError]);

  const handleEnd = async () => {
    if (!endingItem) return;
    setIsEnding(true);
    try {
      const res = await endAssignment(endingItem.id);
      setEndingItem(null);
      onSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to end assignment."));
      setEndingItem(null);
    } finally {
      setIsEnding(false);
    }
  };

  const columns: AdminTableColumn<SubjectAssignment>[] = [
    {
      key: "subject",
      header: "Subject / Darja",
      render: (a) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{a.subject.title}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{a.darja.name}</div>
        </div>
      ),
    },
    {
      key: "teacher",
      header: "Teacher",
      render: (a) => <span className="text-sm text-gray-700 dark:text-gray-300">{a.teacher.fullName}</span>,
    },
    {
      key: "session",
      header: "Session",
      render: (a) => <span className="text-xs text-gray-600 dark:text-gray-300">{a.session.name}</span>,
    },
    {
      key: "dates",
      header: "Period",
      render: (a) => (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {formatDisplayDate(a.assignedFrom)} to {a.assignedTo ? formatDisplayDate(a.assignedTo) : "Present"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (a) => <Badge size="sm" color={a.isActive ? "success" : "light"}>{a.isActive ? "Active" : "Ended"}</Badge>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (a) =>
        a.isActive ? (
          <Button size="sm" variant="outline" startIcon={<CloseLineIcon className="size-3.5 text-error-500" />} onClick={() => setEndingItem(a)} className="py-1.5! px-3! text-xs! text-error-600! dark:text-error-400!">
            End
          </Button>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <FormSelect ariaLabel="Filter by session" value={sessionFilter} onChange={(v) => { setSessionFilter(v); setPage(1); }} options={sessions.map((s) => ({ value: String(s.id), label: s.name }))} emptyOptionLabel="All Sessions" containerClassName="w-40" />
          <FormSelect ariaLabel="Filter by Darja" value={darjaFilter} onChange={(v) => { setDarjaFilter(v); setPage(1); }} options={darjas.map((d) => ({ value: String(d.id), label: d.name }))} emptyOptionLabel="All Darjas" containerClassName="w-44" />
          <FormSelect ariaLabel="Filter by teacher" value={teacherFilter} onChange={(v) => { setTeacherFilter(v); setPage(1); }} options={teachers.map((t) => ({ value: String(t.id), label: t.fullName }))} emptyOptionLabel="All Teachers" containerClassName="w-48" />
          <FormSelect ariaLabel="Filter by status" value={activeFilter} onChange={(v) => { setActiveFilter(v); setPage(1); }} options={STATUS_OPTIONS} emptyOptionLabel="All Statuses" containerClassName="w-32" />
        </div>

        <Button size="sm" startIcon={<PlusIcon className="size-4" />} onClick={assignModal.openModal}>
          Assign Subject
        </Button>
      </div>

      <AdminDataTable columns={columns} rows={rows} rowKey={(a) => a.id} isLoading={isLoading} loadingText="Loading assignments..." emptyIcon={<TaskIcon className="size-8" />} emptyTitle="No subject assignments" emptyDescription="Assign active teachers to subjects before scheduling." pagination={pagination} onPageChange={setPage} itemLabel="assignments" />

      <AssignSubjectModal
        key={assignModal.isOpen ? "open" : "closed"}
        isOpen={assignModal.isOpen}
        onClose={assignModal.closeModal}
        sessions={sessions}
        darjas={darjas}
        courses={courses}
        teachers={teachers}
        onSaved={(msg) => { onSuccess(msg); setRefreshTick((t) => t + 1); }}
      />

      <ConfirmDialog
        isOpen={Boolean(endingItem)}
        onClose={() => setEndingItem(null)}
        onConfirm={handleEnd}
        title="End Assignment?"
        message={`End ${endingItem?.teacher.fullName ?? ""}'s assignment for ${endingItem?.subject.title ?? ""}?`}
        confirmLabel="End Assignment"
        variant="danger"
        isLoading={isEnding}
      />
    </div>
  );
};

export default SubjectAssignmentsTab;
