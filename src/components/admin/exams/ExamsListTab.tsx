import React, { useEffect, useState } from "react";
import {
  ArrowRightIcon,
  DocsIcon,
  PencilIcon,
  PlusIcon,
  TaskIcon,
} from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ConfirmDialog,
  EXAM_STATUS_BADGE,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  advanceExamStatus,
  EXAM_STATUSES,
  formatDisplayDate,
  getApiErrorMessage,
  listExams,
  type AcademicSession,
  type Darja,
  type ExamRecord,
  type ExamStatus,
  type PaginationMeta,
  type StaffMember,
} from "@/services/admin";
import ExamFormModal from "./ExamFormModal";
import ExamSubjectsModal from "./ExamSubjectsModal";

interface ExamsListTabProps {
  sessions: AcademicSession[];
  darjas: Darja[];
  staffList: StaffMember[];
  defaultSessionId: string;
  onExamsChanged: () => void;
}

const ExamsListTab: React.FC<ExamsListTabProps> = ({
  sessions,
  darjas,
  staffList,
  defaultSessionId,
  onExamsChanged,
}) => {
  const [sessionId, setSessionId] = useState(defaultSessionId);
  const [darjaId, setDarjaId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<ExamRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamRecord | null>(null);
  const [subjectsExamId, setSubjectsExamId] = useState<number | null>(null);
  const [advanceTarget, setAdvanceTarget] = useState<{
    exam: ExamRecord;
    nextStatus: Extract<ExamStatus, "Ongoing" | "Completed">;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await listExams({
          sessionId: sessionId ? Number(sessionId) : undefined,
          darjaId: darjaId ? Number(darjaId) : undefined,
          status: (statusFilter as ExamStatus) || undefined,
          page,
          limit: 20,
        });
        if (!active) return;
        setRows(res.data);
        setPagination(res.pagination);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load exams."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [sessionId, darjaId, statusFilter, page, reloadKey]);

  const refresh = () => {
    setReloadKey((k) => k + 1);
    onExamsChanged();
  };

  const handleAdvanceStatus = async () => {
    if (!advanceTarget) return;
    setIsAdvancing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await advanceExamStatus(advanceTarget.exam.id, advanceTarget.nextStatus);
      setSuccessMsg(res.message);
      setAdvanceTarget(null);
      refresh();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to update exam status."));
    } finally {
      setIsAdvancing(false);
    }
  };

  const columns: AdminTableColumn<ExamRecord>[] = [
    {
      key: "title",
      header: "Exam",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.darja.name} | {row.session.name}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => (
        <Badge color={row.type === "Annual" ? "primary" : "light"} size="sm">
          {row.type}
        </Badge>
      ),
    },
    {
      key: "dates",
      header: "Dates",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {formatDisplayDate(row.startDate)} to {formatDisplayDate(row.endDate)}
        </span>
      ),
    },
    {
      key: "subjects",
      header: "Papers",
      render: (row) => (
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {row.subjectCount ?? 0}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={EXAM_STATUS_BADGE[row.status]} size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (row) => {
        const nextStatus =
          row.status === "Scheduled"
            ? "Ongoing"
            : row.status === "Ongoing"
              ? "Completed"
              : null;
        return (
          <div className="inline-flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              startIcon={<DocsIcon className="h-3.5 w-3.5" />}
              onClick={() => setSubjectsExamId(row.id)}
            >
              Papers
            </Button>
            {row.status === "Scheduled" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                startIcon={<PencilIcon className="h-3.5 w-3.5" />}
                onClick={() => {
                  setEditingExam(row);
                  setIsFormOpen(true);
                }}
              >
                Edit
              </Button>
            )}
            {nextStatus && (
              <Button
                type="button"
                size="sm"
                endIcon={<ArrowRightIcon className="h-3.5 w-3.5" />}
                onClick={() => setAdvanceTarget({ exam: row, nextStatus })}
              >
                {nextStatus === "Ongoing" ? "Start" : "Complete"}
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <ComponentCard title="Exams & Subject Papers">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}
        {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-3/4">
            <FormSelect
              label="Session"
              value={sessionId}
              onChange={(v) => {
                setSessionId(v);
                setPage(1);
              }}
              options={sessions.map((s) => ({
                value: String(s.id),
                label: s.name,
              }))}
              emptyOptionLabel="All sessions"
            />
            <FormSelect
              label="Darja"
              value={darjaId}
              onChange={(v) => {
                setDarjaId(v);
                setPage(1);
              }}
              options={darjas.map((d) => ({ value: String(d.id), label: d.name }))}
              emptyOptionLabel="All Darjas"
            />
            <FormSelect
              label="Status"
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
              options={EXAM_STATUSES.map((s) => ({ value: s, label: s }))}
              emptyOptionLabel="All statuses"
            />
          </div>

          <Button
            type="button"
            size="sm"
            startIcon={<PlusIcon className="h-4 w-4" />}
            onClick={() => {
              setEditingExam(null);
              setIsFormOpen(true);
            }}
          >
            Create Exam
          </Button>
        </div>

        <AdminDataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          isLoading={isLoading}
          loadingText="Loading exams..."
          emptyIcon={<TaskIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No exams found"
          emptyDescription="Create an exam to schedule papers and marks entry."
          pagination={pagination}
          onPageChange={setPage}
          itemLabel="exams"
        />
      </ComponentCard>

      <ExamFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        editingExam={editingExam}
        sessions={sessions}
        darjas={darjas}
        defaultSessionId={defaultSessionId}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          refresh();
        }}
      />

      <ExamSubjectsModal
        examId={subjectsExamId}
        staffList={staffList}
        onClose={() => setSubjectsExamId(null)}
        onUpdated={refresh}
      />

      <ConfirmDialog
        isOpen={Boolean(advanceTarget)}
        onClose={() => setAdvanceTarget(null)}
        onConfirm={handleAdvanceStatus}
        title={
          advanceTarget?.nextStatus === "Ongoing" ? "Start Examination" : "Complete Examination"
        }
        message={
          advanceTarget
            ? `Move "${advanceTarget.exam.title}" to ${advanceTarget.nextStatus}?`
            : ""
        }
        confirmLabel={advanceTarget?.nextStatus === "Ongoing" ? "Start Exam" : "Mark Completed"}
        isLoading={isAdvancing}
      />
    </>
  );
};

export default ExamsListTab;
