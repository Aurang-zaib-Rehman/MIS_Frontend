import React, { useEffect, useState } from "react";
import { EyeIcon, PencilIcon, PlusIcon, ShootingStarIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  COMPETITION_STATUS_BADGE,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  COMPETITION_STATUSES,
  formatDisplayDate,
  getApiErrorMessage,
  listCompetitions,
  listStaff,
  listStudents,
  type CompetitionRecord,
  type CompetitionStatus,
  type PaginationMeta,
  type StaffMember,
  type StudentRecord,
} from "@/services/admin";
import CompetitionFormModal from "@/components/admin/competitions/CompetitionFormModal";
import CompetitionDetailModal from "@/components/admin/competitions/CompetitionDetailModal";

const CompetitionsPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<CompetitionRecord[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingComp, setEditingComp] = useState<CompetitionRecord | null>(null);
  const [detailCompId, setDetailCompId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadLookups = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const [stfRes, stuRes] = await Promise.all([
          listStaff({ status: "Active", limit: 100 }),
          listStudents({ status: "Active", limit: 100 }),
        ]);
        if (!active) return;
        setStaffList(stfRes.data);
        setStudents(stuRes.data);
      } catch {
        // Optional lookup failure surfaced on action
      }
    };
    void loadLookups();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await listCompetitions({
          status: (statusFilter as CompetitionStatus) || undefined,
          page,
          limit: 20,
        });
        if (!active) return;
        setRows(res.data);
        setPagination(res.pagination);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load competitions."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [statusFilter, page, reloadKey]);

  const columns: AdminTableColumn<CompetitionRecord>[] = [
    {
      key: "title",
      header: "Competition",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.title}</p>
          <p className="text-xs text-gray-500">
            {formatDisplayDate(r.date)}
            {r.levelCategory ? ` | ${r.levelCategory}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "policy",
      header: "Scoring / Marks",
      render: (r) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {r.scoringPolicy} ({r.criteriaTotal}/{r.maxMarks})
        </span>
      ),
    },
    {
      key: "counts",
      header: "Panel / Students",
      render: (r) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {r.judgesCount} judges | {r.participantsCount} students
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge color={COMPETITION_STATUS_BADGE[r.status]} size="sm">
          {r.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (r) => (
        <div className="inline-flex items-center gap-2">
          {r.status === "Upcoming" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              startIcon={<PencilIcon className="h-3.5 w-3.5" />}
              onClick={() => {
                setEditingComp(r);
                setIsFormOpen(true);
              }}
            >
              Edit
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            startIcon={<EyeIcon className="h-3.5 w-3.5" />}
            onClick={() => setDetailCompId(r.id)}
          >
            Manage
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageMeta
        title="Competitions | Madrassa MIS"
        description="Manage student competitions, judging criteria, panels, participants, and results."
      />
      <PageBreadcrumb pageTitle="Competitions" />

      <div className="space-y-6">
        <ComponentCard title="Madrassa Competitions">
          {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}
          {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:w-56">
              <FormSelect
                label="Status"
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
                options={COMPETITION_STATUSES.map((s) => ({ value: s, label: s }))}
                emptyOptionLabel="All statuses"
              />
            </div>

            <Button
              type="button"
              size="sm"
              startIcon={<PlusIcon className="h-4 w-4" />}
              onClick={() => {
                setEditingComp(null);
                setIsFormOpen(true);
              }}
            >
              Create Competition
            </Button>
          </div>

          <AdminDataTable
            columns={columns}
            rows={rows}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            loadingText="Loading competitions..."
            emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No competitions found"
            emptyDescription="Create a competition to configure criteria, judges, and participants."
            pagination={pagination}
            onPageChange={setPage}
            itemLabel="competitions"
          />
        </ComponentCard>
      </div>

      <CompetitionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        editingCompetition={editingComp}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
        }}
      />

      <CompetitionDetailModal
        key={detailCompId ?? "closed"}
        competitionId={detailCompId}
        staffList={staffList}
        students={students}
        onClose={() => setDetailCompId(null)}
        onUpdated={() => setReloadKey((k) => k + 1)}
      />
    </>
  );
};

export default CompetitionsPage;
