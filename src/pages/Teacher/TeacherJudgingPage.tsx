import React, { useState } from "react";
import { useSearchParams } from "react-router";
import { PencilIcon, ShootingStarIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  COMPETITION_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatDisplayDate } from "@/services/admin";
import {
  getMyJudgingCompetitions,
  type TeacherJudgingCompetition,
} from "@/services/teacher";
import JudgingSheetModal from "@/components/teacher/judging/JudgingSheetModal";

const TeacherJudgingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCompId = Number(searchParams.get("competitionId"));

  const [activeCompId, setActiveCompId] = useState<number | null>(
    Number.isInteger(initialCompId) && initialCompId > 0 ? initialCompId : null,
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data, loading, error, reload } = useAsyncQuery(
    () => getMyJudgingCompetitions(),
    [],
  );

  const handleCloseModal = () => {
    setActiveCompId(null);
    if (searchParams.has("competitionId")) {
      const next = new URLSearchParams(searchParams);
      next.delete("competitionId");
      setSearchParams(next, { replace: true });
    }
  };

  const columns: AdminTableColumn<TeacherJudgingCompetition>[] = [
    {
      key: "title",
      header: "Competition",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatDisplayDate(row.date)}
            {row.levelCategory ? ` | ${row.levelCategory}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "role",
      header: "My Role",
      render: (row) => (
        <Badge color={row.myRole === "Head" ? "primary" : "info"} size="sm">
          {row.myRole} Judge
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={COMPETITION_STATUS_BADGE[row.status]} size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      key: "progress",
      header: "My Progress",
      render: (row) => (
        <div className="text-xs text-gray-700 dark:text-gray-300">
          <p className="font-medium">
            {row.markedByMe}/{row.participants} marked
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Remaining: {row.remainingForMe}
          </p>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant={row.status === "Ongoing" ? "primary" : "outline"}
          size="sm"
          startIcon={<PencilIcon className="h-3.5 w-3.5" />}
          onClick={() => setActiveCompId(row.id)}
        >
          {row.status === "Ongoing" ? "Evaluate" : "View Scores"}
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageMeta
        title="Competition Judging | Madrassa MIS"
        description="Evaluate participants across assigned competitions."
      />
      <PageBreadcrumb pageTitle="Competition Judging" />

      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load competitions" onRetry={reload} />
        {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

        <ComponentCard
          title="Assigned Competitions"
          desc="Score participants by criteria while competitions are ongoing."
        >
          <AdminDataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(row) => row.id}
            isLoading={loading}
            loadingText="Loading competitions..."
            emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No judging assignments"
            emptyDescription="You are not currently assigned as a judge for any active competition."
          />
        </ComponentCard>
      </div>

      <JudgingSheetModal
        key={activeCompId ?? "closed"}
        competitionId={activeCompId}
        onClose={handleCloseModal}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          reload();
        }}
      />
    </>
  );
};

export default TeacherJudgingPage;
