import Badge from "@/components/ui/badge/Badge";
import {
  ATTENDANCE_STATUS_BADGE,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { ATTENDANCE_STATUSES, type AttendanceStatus } from "@/services/admin";
import type { TeacherClassAttendanceStudent } from "@/services/teacher";

const STATUS_OPTIONS = ATTENDANCE_STATUSES.map((s) => ({ value: s, label: s }));

interface BuildAttendanceColumnsParams {
  canEdit: boolean;
  isSaving: boolean;
  draft: Record<number, "" | AttendanceStatus>;
  onStatusChange: (studentId: number, status: "" | AttendanceStatus) => void;
}

export function buildTeacherAttendanceColumns({
  canEdit,
  isSaving,
  draft,
  onStatusChange,
}: BuildAttendanceColumnsParams): AdminTableColumn<TeacherClassAttendanceStudent>[] {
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
      key: "status",
      header: "Attendance",
      render: (row) =>
        canEdit ? (
          <FormSelect
            ariaLabel={`Attendance for ${row.fullName}`}
            value={draft[row.studentId] ?? ""}
            onChange={(val) => onStatusChange(row.studentId, val as "" | AttendanceStatus)}
            options={STATUS_OPTIONS}
            emptyOptionLabel="Select status"
            disabled={isSaving}
            containerClassName="w-36"
          />
        ) : row.status ? (
          <Badge color={ATTENDANCE_STATUS_BADGE[row.status]} size="sm">
            {row.status}
          </Badge>
        ) : (
          <Badge color="light" size="sm">
            Not Marked
          </Badge>
        ),
    },
    {
      key: "note",
      header: "System Note",
      render: (row) =>
        row.isAutoConverted ? (
          <div className="space-y-0.5">
            <Badge color="warning" size="sm">
              Auto-converted to Absent
            </Badge>
            {row.conversionReason && (
              <p className="text-xs text-warning-700 dark:text-warning-400">
                {row.conversionReason}
              </p>
            )}
          </div>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];
}
