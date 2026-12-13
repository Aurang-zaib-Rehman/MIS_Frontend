import React from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { COMPETITION_STATUS_BADGE } from "@/components/admin/common";
import { formatDisplayDate, type CompetitionDetail } from "@/services/admin";

interface CompetitionLifecycleHeaderProps {
  detail: CompetitionDetail | null;
  onStart: () => void;
  onComplete: () => void;
  onToggleReopen: () => void;
  onPublish: () => void;
}

const CompetitionLifecycleHeader: React.FC<CompetitionLifecycleHeaderProps> = ({
  detail,
  onStart,
  onComplete,
  onToggleReopen,
  onPublish,
}) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between pr-8">
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {detail?.title ?? "Competition Setup"}
        </h4>
        {detail && (
          <Badge color={COMPETITION_STATUS_BADGE[detail.status]} size="sm">
            {detail.status}
          </Badge>
        )}
      </div>
      {detail && (
        <p className="mt-1 text-sm text-gray-500">
          {formatDisplayDate(detail.date)} | Policy: {detail.scoringPolicy} | Max Marks:{" "}
          {detail.maxMarks}
        </p>
      )}
    </div>

    {detail && (
      <div className="flex flex-wrap gap-2">
        {detail.status === "Upcoming" && (
          <Button size="sm" onClick={onStart}>
            Start Competition
          </Button>
        )}
        {detail.status === "Ongoing" && (
          <Button size="sm" onClick={onComplete}>
            Complete
          </Button>
        )}
        {detail.status === "Completed" && (
          <>
            <Button variant="outline" size="sm" onClick={onToggleReopen}>
              Reopen
            </Button>
            <Button size="sm" onClick={onPublish}>
              Publish Results
            </Button>
          </>
        )}
      </div>
    )}
  </div>
);

export default CompetitionLifecycleHeader;
