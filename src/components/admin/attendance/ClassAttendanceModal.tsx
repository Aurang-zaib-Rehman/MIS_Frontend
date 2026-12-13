import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import {
  CLASS_SESSION_BADGE,
  EmptyState,
  FormSelect,
  ModalFooter,
} from "@/components/admin/common";
import { CheckCircleIcon, LockIcon } from "@/icons";
import {
  ATTENDANCE_STATUSES,
  formatDisplayDate,
  getApiErrorMessage,
  getClassSessionAttendance,
  saveClassSessionAttendance,
  setClassEditWindow,
  type AttendanceStatus,
  type ClassAttendanceHeader,
  type ClassRosterStudent,
} from "@/services/admin";

const STATUS_OPTIONS = ATTENDANCE_STATUSES.map((s) => ({ value: s, label: s }));

interface ClassAttendanceModalProps {
  classSessionId: number | null;
  onClose: () => void;
  onUpdated: (message: string) => void;
}

const ClassAttendanceModal: React.FC<ClassAttendanceModalProps> = ({
  classSessionId,
  onClose,
  onUpdated,
}) => {
  const [header, setHeader] = useState<ClassAttendanceHeader | null>(null);
  const [students, setStudents] = useState<ClassRosterStudent[]>([]);
  const [draft, setDraft] = useState<Record<number, "" | AttendanceStatus>>({});
  const [windowInput, setWindowInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isWindowBusy, setIsWindowBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoNote, setInfoNote] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!classSessionId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await getClassSessionAttendance(classSessionId);
        if (active) {
          setHeader(res.class);
          setStudents(res.students);
          const init: Record<number, "" | AttendanceStatus> = {};
          for (const st of res.students) init[st.studentId] = st.status ?? "";
          setDraft(init);
        }
      } catch (err: unknown) {
        if (active) setError(getApiErrorMessage(err, "Failed to load class roster."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [classSessionId, reloadTick]);

  if (!classSessionId) return null;

  const handleMarkAllPresent = () => {
    const next: Record<number, AttendanceStatus> = {};
    for (const s of students) next[s.studentId] = "Present";
    setDraft(next);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoNote(null);

    const records = students
      .map((s) => (draft[s.studentId] ? { studentId: s.studentId, status: draft[s.studentId] as AttendanceStatus } : null))
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (records.length === 0) return setError("Mark at least one student.");

    setIsSaving(true);
    try {
      const res = await saveClassSessionAttendance(classSessionId, records);
      const converted = res.data.autoConvertedToAbsent;
      const msg =
        converted.length > 0
          ? `${res.message}. Auto-converted to Absent (3 Lates): ${converted.map((c) => c.admissionNo).join(", ")}.`
          : res.message;
      setInfoNote(msg);
      onUpdated(msg);
      setReloadTick((t) => t + 1);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save attendance."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetWindow = async (untilValue: string | null) => {
    setError(null);
    setIsWindowBusy(true);
    try {
      let formatted: string | null = null;
      if (untilValue) {
        const dt = new Date(untilValue);
        if (Number.isNaN(dt.getTime())) {
          setError("Enter a valid date and time.");
          setIsWindowBusy(false);
          return;
        }
        formatted = dt.toISOString().replace(/\.\d{3}Z$/, "Z");
      }
      const res = await setClassEditWindow(classSessionId, formatted);
      setHeader(res.data);
      setWindowInput("");
      setInfoNote(res.message);
      onUpdated(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to update edit window."));
    } finally {
      setIsWindowBusy(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} className="max-h-[92vh] max-w-3xl overflow-y-auto p-6 sm:p-8">
      <form onSubmit={handleSave} className="space-y-5">
        <div className="pe-8">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {header ? `${header.subject.title} (${header.darja.name})` : "Class Attendance"}
            </h4>
            {header && <Badge size="sm" color={CLASS_SESSION_BADGE[header.status]}>{header.status}</Badge>}
          </div>
          {header && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {formatDisplayDate(header.date)} / {header.startTime} to {header.endTime}
            </p>
          )}
        </div>

        {error && <Alert variant="error" title="Error" message={error} />}
        {infoNote && <Alert variant="success" title="Saved" message={infoNote} />}

        {/* Teacher Edit Window Control */}
        {header && header.status !== "Cancelled" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-800/40">
            <div className="flex items-center gap-2 text-xs">
              <LockIcon className="size-4 text-brand-500" />
              <span className="font-medium text-gray-700 dark:text-gray-300">Teacher Edit Window:</span>
              <Badge size="sm" color={header.editWindowOpen ? "success" : "light"}>
                {header.editWindowOpen ? "Open" : "Closed"}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="datetime-local"
                aria-label="Open edit window until"
                value={windowInput}
                onChange={(e) => setWindowInput(e.target.value)}
                disabled={isWindowBusy}
                className="h-9 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              />
              <Button type="button" size="sm" variant="outline" disabled={!windowInput || isWindowBusy} onClick={() => handleSetWindow(windowInput)} className="py-1.5! px-2.5! text-xs!">
                Open Window
              </Button>
              {header.editWindowOpen && (
                <Button type="button" size="sm" variant="outline" disabled={isWindowBusy} onClick={() => handleSetWindow(null)} className="py-1.5! px-2.5! text-xs! text-error-600!">
                  Close
                </Button>
              )}
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">Loading students...</div>
        ) : students.length === 0 ? (
          <EmptyState title="No students enrolled in this Darja" />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500 dark:text-gray-400">{students.length} students</span>
              <Button type="button" size="sm" variant="outline" startIcon={<CheckCircleIcon className="size-3.5 text-success-600" />} onClick={handleMarkAllPresent} className="py-1.5! px-3! text-xs!">
                Mark All Present
              </Button>
            </div>

            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {students.map((st) => (
                <div key={st.studentId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-gray-800 dark:text-white/90">{st.fullName}</span>
                      <span className="font-mono text-xs text-gray-500 dark:text-gray-400">{st.admissionNo}</span>
                      {st.isAutoConverted && (
                        <Badge size="sm" color="warning">Auto-Converted</Badge>
                      )}
                    </div>
                    {st.isAutoConverted && st.conversionReason && (
                      <p className="mt-0.5 text-[11px] text-warning-600 dark:text-orange-400">
                        {st.conversionReason}
                      </p>
                    )}
                  </div>
                  <FormSelect
                    ariaLabel={`Status for ${st.fullName}`}
                    value={draft[st.studentId] ?? ""}
                    onChange={(v) => setDraft((prev) => ({ ...prev, [st.studentId]: v as "" | AttendanceStatus }))}
                    options={STATUS_OPTIONS}
                    emptyOptionLabel="Select"
                    containerClassName="w-32"
                    className="h-9! py-1! text-xs!"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <ModalFooter onCancel={onClose} cancelLabel="Close" submitLabel="Save Attendance" isLoading={isSaving} submitDisabled={students.length === 0 || header?.status === "Cancelled"} />
      </form>
    </Modal>
  );
};

export default ClassAttendanceModal;
