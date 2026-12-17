import React, { useMemo, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Label from "@/components/form/Label";
import { SecureInput } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  DAY_OF_WEEK_OPTIONS,
  changeTimetableSlot,
  createTimetableSlot,
  getApiErrorMessage,
  getLocalIsoDate,
  type AcademicSession,
  type Course,
  type Darja,
  type Room,
  type TimetableSlot,
} from "@/services/admin";
import {
  computeRoomAvailability,
  getBlockOptions,
  getRoomBlockKey,
  isValidTimeRange,
  useDayTimetableSlots,
} from "./timetableAvailability";
import TimetableRoomSelector from "./TimetableRoomSelector";

interface TimetableSlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSlot: TimetableSlot | null;
  sessions: AcademicSession[];
  darjas: Darja[];
  courses: Course[];
  rooms: Room[];
  existingSlots?: TimetableSlot[];
  onSaved: (message: string) => void;
}

const TIME_INPUT_CLASS =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

const TimetableSlotModal: React.FC<TimetableSlotModalProps> = ({
  isOpen,
  onClose,
  editingSlot,
  sessions,
  darjas,
  courses,
  rooms,
  existingSlots = [],
  onSaved,
}) => {
  const activeSession = sessions.find((s) => s.status === "Active");
  const initialRoom = editingSlot
    ? rooms.find((r) => r.id === editingSlot.room.id) ?? null
    : null;

  const [sessionId, setSessionId] = useState(
    editingSlot ? String(editingSlot.session.id) : activeSession ? String(activeSession.id) : "",
  );
  const [darjaFilter, setDarjaFilter] = useState(editingSlot ? String(editingSlot.darja.id) : "");
  const [courseId, setCourseId] = useState(editingSlot ? String(editingSlot.subject.id) : "");
  const [selectedBlock, setSelectedBlock] = useState(initialRoom ? getRoomBlockKey(initialRoom) : "");
  const [roomId, setRoomId] = useState(editingSlot ? String(editingSlot.room.id) : "");
  const [dayOfWeek, setDayOfWeek] = useState(editingSlot ? String(editingSlot.dayOfWeek) : "1");
  const [periodNumber, setPeriodNumber] = useState(editingSlot ? String(editingSlot.periodNumber) : "1");
  const [startTime, setStartTime] = useState(editingSlot?.startTime ?? "08:00");
  const [endTime, setEndTime] = useState(editingSlot?.endTime ?? "08:45");
  const [effectiveFrom, setEffectiveFrom] = useState(() => getLocalIsoDate());
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const effectiveSessionId = sessionId ? Number(sessionId) : activeSession?.id;
  const { slots: daySlots, isLoading: isLoadingSlots } = useDayTimetableSlots(
    isOpen,
    effectiveSessionId,
    Number(dayOfWeek),
    existingSlots,
  );

  const activeCourses = useMemo(
    () => courses.filter((c) => c.status === "Active" && (!darjaFilter || c.darjaId === Number(darjaFilter))),
    [courses, darjaFilter],
  );
  const blockOptions = useMemo(() => getBlockOptions(rooms), [rooms]);
  const hasValidSchedule = Boolean(dayOfWeek && isValidTimeRange(startTime, endTime));

  const availability = useMemo(
    () =>
      computeRoomAvailability({
        rooms,
        slots: daySlots,
        selectedBlock,
        dayOfWeek: Number(dayOfWeek),
        startTime,
        endTime,
        sessionId: effectiveSessionId,
        editingSlotId: editingSlot?.id ?? null,
      }),
    [rooms, daySlots, selectedBlock, dayOfWeek, startTime, endTime, effectiveSessionId, editingSlot],
  );

  const effectiveRoomId = availability.availableRooms.some((r) => String(r.id) === roomId)
    ? roomId
    : "";

  const handleScheduleChange = (next: { day?: string; start?: string; end?: string; session?: string }) => {
    const nextDay = next.day ?? dayOfWeek;
    const nextStart = next.start ?? startTime;
    const nextEnd = next.end ?? endTime;
    const nextSession = next.session !== undefined ? next.session : sessionId;
    if (next.day !== undefined) setDayOfWeek(next.day);
    if (next.start !== undefined) setStartTime(next.start);
    if (next.end !== undefined) setEndTime(next.end);
    if (next.session !== undefined) setSessionId(next.session);
    if (error) setError(null);
    if (roomId) {
      const check = computeRoomAvailability({
        rooms,
        slots: daySlots,
        selectedBlock,
        dayOfWeek: Number(nextDay),
        startTime: nextStart,
        endTime: nextEnd,
        sessionId: nextSession ? Number(nextSession) : activeSession?.id,
        editingSlotId: editingSlot?.id ?? null,
      });
      if (!check.availableRooms.some((r) => String(r.id) === roomId)) setRoomId("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!editingSlot && !courseId) return setError("Select a subject.");
    if (!startTime || !endTime) return setError("Start and end times are required.");
    if (endTime <= startTime) return setError("End time must be after start time.");
    if (!selectedBlock) return setError("Select a block / building.");
    if (!effectiveRoomId) return setError("Select an available room.");

    const periodCheck = validateAndSanitizeField(periodNumber, {
      preset: "numeric", required: true, min: 1, max: 20, label: "Period Number",
    });
    if (!periodCheck.valid) return setError(periodCheck.error ?? "Period must be 1-20.");

    setIsSaving(true);
    try {
      const base = {
        roomId: Number(effectiveRoomId),
        dayOfWeek: Number(dayOfWeek),
        periodNumber: Number(periodCheck.sanitized),
        startTime,
        endTime,
      };
      const res = editingSlot
        ? await changeTimetableSlot(editingSlot.id, base)
        : await createTimetableSlot({
            ...base,
            courseId: Number(courseId),
            sessionId: sessionId ? Number(sessionId) : undefined,
            effectiveFrom: effectiveFrom || undefined,
          });
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save timetable slot."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-xl p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {editingSlot ? "Change Timetable Slot" : "Add Timetable Slot"}
        </h4>
        {editingSlot && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {editingSlot.subject.title} ({editingSlot.darja.name}) / {editingSlot.teacher.fullName}
          </p>
        )}
        {error && (
          <div className="mt-4">
            <Alert variant="error" title="Schedule Conflict / Error" message={error} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          {!editingSlot && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormSelect label="Session" value={sessionId} onChange={(v) => handleScheduleChange({ session: v })} options={sessions.map((s) => ({ value: String(s.id), label: `${s.name} (${s.status})` }))} emptyOptionLabel="Active Session" disabled={isSaving} />
                <FormSelect label="Filter by Darja" value={darjaFilter} onChange={(v) => { setDarjaFilter(v); setCourseId(""); }} options={darjas.map((d) => ({ value: String(d.id), label: d.name }))} emptyOptionLabel="All Darjas" disabled={isSaving} />
              </div>
              <FormSelect label="Subject (Must have an active teacher)" required value={courseId} onChange={(v) => { setCourseId(v); if (error) setError(null); }} options={activeCourses.map((c) => ({ value: String(c.id), label: `${c.subjectTitle} (${c.darjaName})` }))} emptyOptionLabel="Select subject" disabled={isSaving} />
            </>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelect label="Day" required value={dayOfWeek} onChange={(v) => handleScheduleChange({ day: v })} options={DAY_OF_WEEK_OPTIONS} disabled={isSaving} />
            <SecureInput label="Period (1-20)" preset="integer" required min={1} max={20} value={periodNumber} onValueChange={setPeriodNumber} disabled={isSaving} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="tt-start">Start Time <span className="text-error-500">*</span></Label>
              <input id="tt-start" type="time" required value={startTime} onChange={(e) => handleScheduleChange({ start: e.target.value })} disabled={isSaving} className={TIME_INPUT_CLASS} />
            </div>
            <div>
              <Label htmlFor="tt-end">End Time <span className="text-error-500">*</span></Label>
              <input id="tt-end" type="time" required value={endTime} onChange={(e) => handleScheduleChange({ end: e.target.value })} disabled={isSaving} className={TIME_INPUT_CLASS} />
            </div>
          </div>

          <TimetableRoomSelector
            blockOptions={blockOptions}
            selectedBlock={selectedBlock}
            onBlockChange={(nextBlock) => { setSelectedBlock(nextBlock); setRoomId(""); if (error) setError(null); }}
            roomId={effectiveRoomId}
            onRoomChange={(v) => { setRoomId(v); if (error) setError(null); }}
            availability={availability}
            hasValidSchedule={hasValidSchedule}
            isLoadingAvailability={isLoadingSlots}
            disabled={isSaving}
          />

          {!editingSlot && (
            <FormDateInput label="Effective From" value={effectiveFrom} onChange={setEffectiveFrom} disabled={isSaving} />
          )}
        </div>

        <ModalFooter onCancel={onClose} submitLabel={editingSlot ? "Update Slot" : "Create Slot"} isLoading={isSaving} />
      </form>
    </Modal>
  );
};

export default TimetableSlotModal;
