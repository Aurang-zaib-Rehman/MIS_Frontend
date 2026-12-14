import React from "react";
import { ShootingStarIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  ApiErrorAlert,
  COMPETITION_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatDisplayDate } from "@/services/admin";
import {
  getStudentCompetitions,
  type StudentCompetitionItem,
} from "@/services/student";

const StudentCompetitionsPage: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(
    () => getStudentCompetitions(),
    [],
  );

  const columns: AdminTableColumn<StudentCompetitionItem>[] = [
    {
      key: "title",
      header: "Competition",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatDisplayDate(row.date)}
            {row.levelCategory ? ` | ${row.levelCategory}` : ""}
            {row.groupName ? ` | Group: ${row.groupName}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge color={COMPETITION_STATUS_BADGE[row.competitionStatus]} size="sm">
            {row.competitionStatus}
          </Badge>
          {row.myStatus === "Withdrawn" && (
            <Badge color="light" size="sm">
              Withdrawn
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "participants",
      header: "Participants",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">{row.participants}</span>
      ),
    },
    {
      key: "score",
      header: "Published Score",
      render: (row) =>
        row.finalScore !== null ? (
          <span className="text-sm font-semibold text-gray-900 dark:text-white/90">
            {row.finalScore} / {row.maxMarks}
          </span>
        ) : (
          <span className="text-xs text-gray-400">Pending publication</span>
        ),
    },
    {
      key: "position",
      header: "Rank",
      align: "end",
      render: (row) =>
        row.position ? (
          <Badge color={row.position <= 3 ? "success" : "info"} size="sm">
            Position #{row.position}
          </Badge>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <>
      <PageMeta
        title="Competitions | Madrassa MIS"
        description="Track competition participation, published scores, and merit ranks."
      />
      <PageBreadcrumb pageTitle="Competitions" />

      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load competitions" onRetry={reload} />

        <ComponentCard
          title="My Competitions"
          desc="Scores and positions are displayed once competition results are published."
        >
          <AdminDataTable
            columns={columns}
            rows={data ?? []}
            rowKey={(row) => row.competitionId}
            isLoading={loading}
            loadingText="Loading competitions..."
            emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No competitions found"
            emptyDescription="Competitions you participate in will appear here."
          />
        </ComponentCard>
      </div>
    </>
  );
};

export default StudentCompetitionsPage;
