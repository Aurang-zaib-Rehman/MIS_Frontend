import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import {
  ConfirmDialog,
  FormDateInput,
  FormSelect,
  ModalFooter,
} from "@/components/admin/common";
import { TrashBinIcon } from "@/icons";
import {
  CALENDAR_EVENT_TYPES,
  toIsoDateOnly,
  type AcademicCalendarEvent,
  type AcademicSession,
  type CalendarEventType,
  type CreateCalendarEventPayload,
} from "@/services/admin";

interface AcademicCalendarEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedEvent: AcademicCalendarEvent | null;
  initialStartDate: string;
  initialEndDate: string;
  sessions: AcademicSession[];
  isSubmitting: boolean;
  errorMessage: string | null;
  onSave: (payload: CreateCalendarEventPayload) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const TYPE_OPTIONS = CALENDAR_EVENT_TYPES.map((t) => ({ value: t, label: t }));

const AcademicCalendarEventModal: React.FC<AcademicCalendarEventModalProps> = ({
  isOpen,
  onClose,
  selectedEvent,
  initialStartDate,
  initialEndDate,
  sessions,
  isSubmitting,
  errorMessage,
  onSave,
  onDelete,
}) => {
  const activeSession = sessions.find((s) => s.status === "Active");
  const [title, setTitle] = useState(selectedEvent?.title ?? "");
  const [eventType, setEventType] = useState<CalendarEventType>(
    selectedEvent?.eventType ?? "Event",
  );
  const [startDate, setStartDate] = useState(
    selectedEvent ? toIsoDateOnly(selectedEvent.startDate) : initialStartDate,
  );
  const [endDate, setEndDate] = useState(
    selectedEvent
      ? toIsoDateOnly(selectedEvent.endDate)
      : initialEndDate !== initialStartDate
        ? initialEndDate
        : "",
  );
  const [sessionId, setSessionId] = useState(
    selectedEvent
      ? selectedEvent.session
        ? String(selectedEvent.session.id)
        : ""
      : activeSession
        ? String(activeSession.id)
        : "",
  );
  const [description, setDescription] = useState(selectedEvent?.description ?? "");
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const sessionOptions = sessions.map((s) => ({
    value: String(s.id),
    label: `${s.name} (${s.status})`,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const titleCheck = validateAndSanitizeField(title, {
      preset: "plainText",
      required: true,
      minLength: 3,
      maxLength: 200,
      label: "Event Title",
    });
    if (!titleCheck.valid) {
      setLocalError(titleCheck.error ?? "Enter a valid event title.");
      return;
    }
    if (!startDate) {
      setLocalError("Start date is required.");
      return;
    }
    if (endDate && endDate < startDate) {
      setLocalError("End date cannot be before start date.");
      return;
    }

    let cleanDescription: string | null = null;
    if (description.trim() !== "") {
      const descCheck = validateAndSanitizeField(description, {
        preset: "multilineText",
        maxLength: 1000,
        label: "Description",
      });
      if (!descCheck.valid) {
        setLocalError(descCheck.error ?? "Enter a valid description.");
        return;
      }
      cleanDescription = String(descCheck.sanitized);
    }

    await onSave({
      title: String(titleCheck.sanitized),
      startDate,
      endDate: endDate || null,
      eventType,
      description: cleanDescription,
      sessionId: sessionId ? Number(sessionId) : null,
    });
  };

  const displayedError = localError || errorMessage;

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} className="max-w-xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} noValidate>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {selectedEvent ? "Edit Calendar Event" : "Add Calendar Event"}
          </h4>

          {displayedError && (
            <div className="mt-4">
              <Alert variant="error" title="Error" message={displayedError} />
            </div>
          )}

          <div className="mt-5 space-y-4">
            <SecureInput
              label="Event Title"
              preset="plainText"
              required
              minLength={3}
              maxLength={200}
              value={title}
              onValueChange={(val) => {
                setTitle(val);
                if (localError) setLocalError(null);
              }}
              placeholder="e.g. Annual Qirat Competition"
              disabled={isSubmitting}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormSelect
                label="Event Type"
                value={eventType}
                onChange={(val) => setEventType(val as CalendarEventType)}
                options={TYPE_OPTIONS}
                disabled={isSubmitting}
              />
              <FormSelect
                label="Academic Session (Optional)"
                value={sessionId}
                onChange={setSessionId}
                options={sessionOptions}
                emptyOptionLabel="None"
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormDateInput
                label="Start Date"
                required
                value={startDate}
                onChange={(val) => {
                  setStartDate(val);
                  if (localError) setLocalError(null);
                }}
                disabled={isSubmitting}
              />
              <FormDateInput
                label="End Date (Optional)"
                value={endDate}
                onChange={(val) => {
                  setEndDate(val);
                  if (localError) setLocalError(null);
                }}
                allowClear
                disabled={isSubmitting}
              />
            </div>

            <SecureTextArea
              label="Description (Optional)"
              maxLength={1000}
              rows={3}
              value={description}
              onValueChange={setDescription}
              placeholder="Optional event details..."
              disabled={isSubmitting}
            />
          </div>

          <ModalFooter
            onCancel={onClose}
            submitLabel={selectedEvent ? "Update Event" : "Add Event"}
            isLoading={isSubmitting}
            leadingAction={
              selectedEvent ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  startIcon={<TrashBinIcon className="size-4 text-error-500" />}
                  onClick={() => setConfirmOpen(true)}
                  disabled={isSubmitting}
                  className="text-error-600! dark:text-error-400!"
                >
                  Delete
                </Button>
              ) : undefined
            }
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          if (!selectedEvent) return;
          setConfirmOpen(false);
          await onDelete(selectedEvent.id);
        }}
        title="Delete Event?"
        message={`Remove "${selectedEvent?.title ?? ""}" from the calendar?`}
        confirmLabel="Delete"
        variant="danger"
        isLoading={isSubmitting}
      />
    </>
  );
};

export default AcademicCalendarEventModal;
