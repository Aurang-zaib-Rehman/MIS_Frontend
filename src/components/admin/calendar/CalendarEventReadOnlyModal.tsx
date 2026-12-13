import React from "react";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  EVENT_TYPE_BADGE_COLOR,
  formatDisplayDate,
  toIsoDateOnly,
  type AcademicCalendarEvent,
} from "@/services/admin";

interface CalendarEventReadOnlyModalProps {
  event: AcademicCalendarEvent | null;
  onClose: () => void;
}

const CalendarEventReadOnlyModal: React.FC<CalendarEventReadOnlyModalProps> = ({
  event,
  onClose,
}) => {
  if (!event) return null;

  const isMultiDay =
    Boolean(event.endDate) &&
    toIsoDateOnly(event.endDate) !== toIsoDateOnly(event.startDate);

  return (
    <Modal isOpen={true} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 pe-8">
          <Badge size="sm" color={EVENT_TYPE_BADGE_COLOR[event.eventType]}>
            {event.eventType}
          </Badge>
          {event.session && (
            <Badge size="sm" color="light">
              {event.session.name}
            </Badge>
          )}
        </div>

        <h4 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          {event.title}
        </h4>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-800/40 dark:text-gray-300">
          <span className="font-medium text-gray-900 dark:text-white">
            Date:
          </span>{" "}
          {formatDisplayDate(event.startDate)}
          {isMultiDay && ` to ${formatDisplayDate(event.endDate)}`}
        </div>

        {event.description && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {event.description}
          </p>
        )}

        <div className="flex justify-end pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CalendarEventReadOnlyModal;
