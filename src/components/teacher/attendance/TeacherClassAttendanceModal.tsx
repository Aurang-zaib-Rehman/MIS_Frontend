import React, { useEffect, useState } from "react";
import { CheckCircleIcon, GroupIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  CLASS_SESSION_BADGE,
  ModalFooter,
} from "@/components/admin/common";
import {
  formatDisplayDate,
  getApiErrorMessage,
  type AttendanceStatus,
} from "@/services/admin";
import {
  getClassAttendanceSheet,
  submitClassAttendance,
  type TeacherClassAttendanceSheet,
} from "@/services/teacher";
import { buildTeacherAttendanceColumns } from "./classAttendanceColumns";

interface TeacherClassAttendanceModalProps {
  classSessionId: number | null;
  onClose: () => void;
  onSaved: (
    message: string,
    autoConverted: Array<{ studentId: number; admissionNo: string }>,
  ) => void;
}

const TeacherClassAttendanceModal: React.FC<TeacherClassAttendanceModalProps> = ({
  classSessionId,
  onClose,
  onSaved,
}) => {
  const [sheet, setSheet] = useState<TeacherClassAttendanceSheet | null>(null);
  const [draft, setDraft] = useState<Record<number, "" | AttendanceStatus>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!classSessionId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setLoadError(null);
      setSaveError(null);
      try {
        const res = await getClassAttendanceSheet(classSessionId);
        if (!active) return;
        setSheet(res);
        const next: Record<number, "" | AttendanceStatus> = {};
        for (const st of res.students) next[st.studentId] = st.status ?? "";
        setDraft(next);
      } catch (err: unknown) {
        if (active) setLoadError(err);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [classSessionId]);

  if (!classSessionId) return null;

  const cls = sheet?.class;
  const canEdit = Boolean(
    cls &&
      cls.status !== "Cancelled" &&
      (cls.status === "Scheduled" || cls.editWindowOpen),
  );

  const handleMarkAllPresent = () => {
    if (!sheet || !canEdit) return;
    const next: Record<number, "" | AttendanceStatus> = {};
    for (const st of sheet.students) next[st.studentId] = "Present";
    setDraft(next);
    setSaveError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheet || !cls || !canEdit) return;
    setSaveError(null);

    const unmarked = sheet.students.filter((st) => !draft[st.studentId]);
    if (cls.status === "Scheduled" && unmarked.length > 0) {
      setSaveError(`Select attendance for all students (${unmarked.length} remaining).`);
      return;
    }

    const records = sheet.students
      .filter((st) => Boolean(draft[st.studentId]))
      .map((st) => ({
        studentId: st.studentId,
        status: draft[st.studentId] as AttendanceStatus,
      }));
    if (records.length === 0) {
      setSaveError("Select at least one student attendance status.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await submitClassAttendance(classSessionId, records);
      onClose();
      onSaved(res.message, res.data.autoConvertedToAbsent ?? []);
    } catch (err: unknown) {
      setSaveError(getApiErrorMessage(err, "Failed to save attendance."));
    } finally {
      setIsSaving(false);
    }
  };

  const columns = buildTeacherAttendanceColumns({
    canEdit,
    isSaving,
    draft,
    onStatusChange: (studentId, status) =>
      setDraft((prev) => ({ ...prev, [studentId]: status })),
  });

  return (
    <Modal isOpen={Boolean(classSessionId)} onClose={onClose} className="max-w-4xl p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white/95">
              {cls ? `${cls.subject.title} (${cls.darja.name})` : "Class Attendance"}
            </h4>
            {cls && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatDisplayDate(cls.date)} | {cls.startTime ?? "-"} to {cls.endTime ?? "-"}
              </p>
            )}
          </div>
          {cls && (
            <div className="flex flex-wrap items-center gap-2">
              <Badge color={CLASS_SESSION_BADGE[cls.status]} size="sm">
                {cls.status}
              </Badge>
              {cls.status === "Held" && (
                <Badge color={cls.editWindowOpen ? "success" : "light"} size="sm">
                  {cls.editWindowOpen ? "Edit Window Open" : "Locked"}
                </Badge>
              )}
            </div>
          )}
        </div>

        <ApiErrorAlert error={loadError} title="Unable to load class roster" />
        {saveError && <Alert variant="error" title="Validation Error" message={saveError} />}

        {cls && cls.status === "Held" && !cls.editWindowOpen && (
          <Alert
            variant="info"
            title="Attendance Locked"
            message="Attendance has already been taken. Ask administration to open an edit window for corrections."
          />
        )}

        {canEdit && sheet && sheet.students.length > 0 && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              startIcon={<CheckCircleIcon className="h-4 w-4" />}
              onClick={handleMarkAllPresent}
              disabled={isSaving}
            >
              Mark All Present
            </Button>
          </div>
        )}

        <div className="max-h-[52vh] overflow-y-auto">
          <AdminDataTable
            columns={columns}
            rows={sheet?.students ?? []}
            rowKey={(row) => row.studentId}
            isLoading={isLoading}
            loadingText="Loading student roster..."
            emptyIcon={<GroupIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No enrolled students"
            emptyDescription="No active students found for this class."
          />
        </div>

        {canEdit ? (
          <ModalFooter
            onCancel={onClose}
            submitLabel={cls?.status === "Scheduled" ? "Save Attendance" : "Update Attendance"}
            loadingLabel="Saving..."
            isLoading={isSaving}
          />
        ) : (
          <div className="flex justify-end pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        )}
      </form>
    </Modal>
  );
};

export default TeacherClassAttendanceModal;
