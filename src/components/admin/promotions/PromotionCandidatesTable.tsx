import React from "react";
import { ShootingStarIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  FormSelect,
  type AdminTableColumn,
  type BadgeColorToken,
  type SelectOption,
} from "@/components/admin/common";
import type {
  AnnualExamOutcome,
  PromotionAction,
  PromotionCandidate,
} from "@/services/admin";

interface PromotionCandidatesTableProps {
  candidates: PromotionCandidate[];
  hasNextDarja: boolean;
  decisions: Record<number, PromotionAction | "">;
  isLoading: boolean;
  onDecisionChange: (studentId: number, action: PromotionAction | "") => void;
}

const EXAM_OUTCOME_BADGE: Record<AnnualExamOutcome, BadgeColorToken> = {
  Pass: "success",
  Fail: "error",
  Pending: "warning",
};

const SUGGESTION_BADGE: Record<PromotionAction, BadgeColorToken> = {
  Promote: "success",
  Graduate: "info",
  Retain: "warning",
};

const PromotionCandidatesTable: React.FC<PromotionCandidatesTableProps> = ({
  candidates,
  hasNextDarja,
  decisions,
  isLoading,
  onDecisionChange,
}) => {
  const actionOptions: SelectOption[] = [
    { value: "Promote", label: "Promote", disabled: !hasNextDarja },
    { value: "Retain", label: "Retain" },
    { value: "Graduate", label: "Graduate", disabled: hasNextDarja },
  ];

  const columns: AdminTableColumn<PromotionCandidate>[] = [
    {
      key: "student",
      header: "Student",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.fullName}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.admissionNo}</p>
        </div>
      ),
    },
    {
      key: "attendance",
      header: "Attendance",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {row.attendance.percentage !== null
            ? `${row.attendance.percentage}% (${row.attendance.totalClasses} classes)`
            : "No records"}
        </span>
      ),
    },
    {
      key: "annualExam",
      header: "Annual Exam",
      render: (row) =>
        row.annualExam ? (
          <div className="flex items-center gap-2">
            <Badge color={EXAM_OUTCOME_BADGE[row.annualExam.result]} size="sm">
              {row.annualExam.result}
            </Badge>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {row.annualExam.examTitle}
            </span>
          </div>
        ) : (
          <span className="text-xs text-gray-400">Not scheduled</span>
        ),
    },
    {
      key: "suggestion",
      header: "Suggestion",
      render: (row) =>
        row.suggestion ? (
          <Badge color={SUGGESTION_BADGE[row.suggestion]} size="sm">
            {row.suggestion}
          </Badge>
        ) : (
          <Badge color="light" size="sm">
            Pending
          </Badge>
        ),
    },
    {
      key: "decision",
      header: "Decision",
      className: "w-44",
      render: (row) => (
        <FormSelect
          ariaLabel={`Decision for ${row.fullName}`}
          value={decisions[row.studentId] ?? ""}
          onChange={(v) => onDecisionChange(row.studentId, v as PromotionAction | "")}
          options={actionOptions}
          emptyOptionLabel="Skip"
          className="h-9 py-1.5 text-xs"
        />
      ),
    },
  ];

  return (
    <AdminDataTable
      columns={columns}
      rows={candidates}
      rowKey={(r) => r.studentId}
      isLoading={isLoading}
      loadingText="Loading promotion candidates..."
      emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
      emptyTitle="No enrolled students found"
      emptyDescription="Select a session and Darja with current enrollments."
    />
  );
};

export default PromotionCandidatesTable;
