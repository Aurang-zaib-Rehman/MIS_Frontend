import React from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { FormSelect } from "@/components/admin/common";
import { PlusIcon } from "@/icons";
import {
  CALENDAR_EVENT_TYPES,
  EVENT_TYPE_BADGE_COLOR,
  type AcademicSession,
  type CalendarEventType,
} from "@/services/admin";

interface CalendarToolbarBarProps {
  isAdmin: boolean;
  typeFilter: string;
  onTypeChange: (value: "" | CalendarEventType) => void;
  sessionFilter: string;
  onSessionChange: (value: string) => void;
  sessions: AcademicSession[];
  onAddClick: () => void;
}

const TYPE_OPTIONS = CALENDAR_EVENT_TYPES.map((t) => ({ value: t, label: t }));

const CalendarToolbarBar: React.FC<CalendarToolbarBarProps> = ({
  isAdmin,
  typeFilter,
  onTypeChange,
  sessionFilter,
  onSessionChange,
  sessions,
  onAddClick,
}) => (
  <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between dark:border-gray-800 dark:bg-white/[0.03]">
    <div className="flex flex-wrap items-center gap-2">
      <span className="me-1 text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
        Types:
      </span>
      {CALENDAR_EVENT_TYPES.map((t) => (
        <Badge key={t} size="sm" color={EVENT_TYPE_BADGE_COLOR[t]}>
          {t}
        </Badge>
      ))}
    </div>

    <div className="flex flex-wrap items-center gap-2.5">
      <FormSelect
        ariaLabel="Filter by event type"
        value={typeFilter}
        onChange={(val) => onTypeChange(val as "" | CalendarEventType)}
        options={TYPE_OPTIONS}
        emptyOptionLabel="All Types"
        containerClassName="w-36"
      />

      {sessions.length > 0 && (
        <FormSelect
          ariaLabel="Filter by academic session"
          value={sessionFilter}
          onChange={onSessionChange}
          options={sessions.map((s) => ({ value: String(s.id), label: s.name }))}
          emptyOptionLabel="All Sessions"
          containerClassName="w-40"
        />
      )}

      {isAdmin && (
        <Button
          size="sm"
          startIcon={<PlusIcon className="size-4" />}
          onClick={onAddClick}
        >
          Add Event
        </Button>
      )}
    </div>
  </div>
);

export default CalendarToolbarBar;
