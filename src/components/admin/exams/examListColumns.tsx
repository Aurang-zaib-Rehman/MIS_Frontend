import { ArrowRightIcon, DocsIcon, PencilIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { EXAM_STATUS_BADGE, type AdminTableColumn } from "@/components/admin/common";
import { formatDisplayDate, type ExamRecord, type ExamStatus } from "@/services/admin";

interface ExamListColumnActions {
  onManagePapers: (examId: number) => void;
  onEdit: (exam: ExamRecord) => void;
  onAdvance: (exam: ExamRecord, nextStatus: Extract<ExamStatus, "Ongoing" | "Completed">) => void;
}

export function buildExamListColumns(
  actions: ExamListColumnActions,
): AdminTableColumn<ExamRecord>[] {
  return [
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
              onClick={() => actions.onManagePapers(row.id)}
            >
              Papers
            </Button>
            {row.status === "Scheduled" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                startIcon={<PencilIcon className="h-3.5 w-3.5" />}
                onClick={() => actions.onEdit(row)}
              >
                Edit
              </Button>
            )}
            {nextStatus && (
              <Button
                type="button"
                size="sm"
                endIcon={<ArrowRightIcon className="h-3.5 w-3.5" />}
                onClick={() => actions.onAdvance(row, nextStatus)}
              >
                {nextStatus === "Ongoing" ? "Start" : "Complete"}
              </Button>
            )}
          </div>
        );
      },
    },
  ];
}
