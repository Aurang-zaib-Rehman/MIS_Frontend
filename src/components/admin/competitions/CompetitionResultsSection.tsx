import React from "react";
import { ShootingStarIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import { AdminDataTable, type AdminTableColumn } from "@/components/admin/common";
import type { CompetitionResultRow, CompetitionResultsData } from "@/services/admin";

interface CompetitionResultsSectionProps {
  resultsData: CompetitionResultsData | null;
  isLoading: boolean;
}

const CompetitionResultsSection: React.FC<CompetitionResultsSectionProps> = ({
  resultsData,
  isLoading,
}) => {
  const columns: AdminTableColumn<CompetitionResultRow>[] = [
    {
      key: "position",
      header: "Pos.",
      render: (r) => (
        <Badge color={r.position === 1 ? "success" : "light"} size="sm">
          #{r.position}
        </Badge>
      ),
    },
    {
      key: "student",
      header: "Student",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {r.student.fullName}
          </p>
          <p className="text-xs text-gray-500">
            {r.student.admissionNo}
            {r.groupName ? ` | ${r.groupName}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "judges",
      header: "Judge Totals",
      render: (r) => (
        <div className="flex flex-wrap gap-1.5 text-xs text-gray-600 dark:text-gray-400">
          {r.judgeTotals.map((j) => (
            <span
              key={j.judge}
              className="rounded border border-gray-200 px-2 py-0.5 dark:border-gray-700"
            >
              {j.judge}: {j.total}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "score",
      header: "Final Score",
      align: "end",
      render: (r) => (
        <span className="text-sm font-semibold text-gray-900 dark:text-white/90">
          {r.finalScore} / {resultsData?.maxMarks ?? 0}
        </span>
      ),
    },
  ];

  return (
    <AdminDataTable
      columns={columns}
      rows={resultsData?.results ?? []}
      rowKey={(r) => r.participationId}
      isLoading={isLoading}
      loadingText="Computing competition results..."
      emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
      emptyTitle="Results not available yet"
      emptyDescription="Complete judge evaluations to preview and publish results."
    />
  );
};

export default CompetitionResultsSection;
