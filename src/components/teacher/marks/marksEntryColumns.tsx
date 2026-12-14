import Badge from "@/components/ui/badge/Badge";
import { SecureInput } from "@/components/security";
import { RESULT_STATUS_BADGE, type AdminTableColumn } from "@/components/admin/common";
import type { TeacherPaperStudentMark } from "@/services/teacher";

interface BuildMarksColumnsParams {
  totalMarks?: number;
  disabled: boolean;
  draft: Record<number, string>;
  isRowEditable: (row: TeacherPaperStudentMark) => boolean;
  onChangeMark: (studentId: number, value: string) => void;
}

export function buildMarksEntryColumns({
  totalMarks,
  disabled,
  draft,
  isRowEditable,
  onChangeMark,
}: BuildMarksColumnsParams): AdminTableColumn<TeacherPaperStudentMark>[] {
  return [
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
      key: "marks",
      header: totalMarks !== undefined ? `Marks (0-${totalMarks})` : "Marks",
      render: (row) =>
        isRowEditable(row) ? (
          <div className="w-28">
            <SecureInput
              preset="decimal"
              min={0}
              max={totalMarks}
              value={draft[row.studentId] ?? ""}
              onValueChange={(val) => onChangeMark(row.studentId, val)}
              placeholder="0"
              aria-label={`Marks for ${row.fullName}`}
              disabled={disabled}
              validateOnBlur={false}
            />
          </div>
        ) : (
          <span className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.marksObtained ?? "-"} / {totalMarks ?? "-"}
          </span>
        ),
    },
    {
      key: "grade",
      header: "Grade",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {row.grade ?? "-"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "end",
      render: (row) =>
        row.resultStatus ? (
          <Badge color={RESULT_STATUS_BADGE[row.resultStatus]} size="sm">
            {row.resultStatus}
          </Badge>
        ) : (
          <Badge color="light" size="sm">
            Not Entered
          </Badge>
        ),
    },
  ];
}

export function parseMarksDraft(
  students: TeacherPaperStudentMark[],
  draft: Record<number, string>,
  totalMarks: number,
): { error: string | null; records: Array<{ studentId: number; marksObtained: number }> } {
  const records: Array<{ studentId: number; marksObtained: number }> = [];
  for (const st of students) {
    const raw = (draft[st.studentId] ?? "").trim();
    if (raw === "") continue;
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0 || num > totalMarks) {
      return {
        error: `${st.fullName} (${st.admissionNo}): marks must be between 0 and ${totalMarks}.`,
        records: [],
      };
    }
    records.push({ studentId: st.studentId, marksObtained: Math.round(num * 100) / 100 });
  }
  return { error: null, records };
}
