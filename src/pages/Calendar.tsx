import { useEffect, useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import type {
  CalendarRef,
  DateSelectInfo,
  EventClickInfo,
  EventDisplayInfo,
  EventInput,
} from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import multiMonthPlugin from "@fullcalendar/react/multimonth";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import themePlugin from "@fullcalendar/react/themes/classic";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/palette.css";
import "@fullcalendar/react/themes/classic/theme.css";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import Alert from "@/components/ui/alert/Alert";
import CalendarEventItem from "@/components/calendar/CalendarEventItem";
import AcademicCalendarEventModal from "@/components/admin/calendar/AcademicCalendarEventModal";
import CalendarEventReadOnlyModal from "@/components/admin/calendar/CalendarEventReadOnlyModal";
import CalendarToolbarBar from "@/components/admin/calendar/CalendarToolbarBar";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useModal } from "@/hooks/useModal";
import {
  createCalendarEvent,
  deleteCalendarEvent,
  getApiErrorMessage,
  getLocalIsoDate,
  listCalendarEvents,
  listSessions,
  toIsoDateOnly,
  updateCalendarEvent,
  type AcademicCalendarEvent,
  type AcademicSession,
  type CalendarEventType,
  type CreateCalendarEventPayload,
} from "@/services/admin";

const TYPE_TO_LEVEL: Record<CalendarEventType, string> = {
  Holiday: "Success",
  Exam: "Danger",
  Competition: "Warning",
  Event: "Primary",
  Other: "Primary",
};

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + deltaDays)).toISOString().slice(0, 10);
}

export default function CalendarPage() {
  const { currentUser } = useAuth();
  const { dir } = useLanguage();
  const { theme } = useTheme();
  const isAdmin = currentUser?.role === "ADMIN";
  const calendarRef = useRef<CalendarRef>(null);
  const modal = useModal();

  const [events, setEvents] = useState<AcademicCalendarEvent[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [typeFilter, setTypeFilter] = useState<"" | CalendarEventType>("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [visibleRange, setVisibleRange] = useState<{ fromDate: string; toDate: string } | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<AcademicCalendarEvent | null>(null);
  const [initialStartDate, setInitialStartDate] = useState("");
  const [initialEndDate, setInitialEndDate] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    listSessions().then((d) => active && setSessions(d)).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!visibleRange) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setPageError(null);
      try {
        const res = await listCalendarEvents({
          fromDate: visibleRange.fromDate,
          toDate: visibleRange.toDate,
          type: typeFilter || undefined,
          sessionId: sessionFilter ? Number(sessionFilter) : undefined,
        });
        if (active) setEvents(res.data);
      } catch (err: unknown) {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load calendar."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [visibleRange, typeFilter, sessionFilter, refreshTick]);

  const fcEvents: EventInput[] = useMemo(
    () =>
      events.map((ev) => {
        const startIso = toIsoDateOnly(ev.startDate);
        const endIso = ev.endDate ? toIsoDateOnly(ev.endDate) : null;
        return {
          id: String(ev.id),
          title: ev.title,
          start: startIso,
          end: endIso && endIso >= startIso ? shiftIsoDate(endIso, 1) : undefined,
          allDay: true,
          extendedProps: { calendar: TYPE_TO_LEVEL[ev.eventType] ?? "Primary", rawEvent: ev },
        };
      }),
    [events],
  );

  const handleDateSelect = (info: DateSelectInfo) => {
    if (!isAdmin) return;
    const startIso = info.startStr.slice(0, 10);
    const rawEnd = info.endStr ? info.endStr.slice(0, 10) : startIso;
    const endIso = rawEnd > startIso ? shiftIsoDate(rawEnd, -1) : startIso;
    setSelectedEvent(null);
    setInitialStartDate(startIso);
    setInitialEndDate(endIso !== startIso ? endIso : "");
    setModalError(null);
    modal.openModal();
  };

  const handleEventClick = (info: EventClickInfo) => {
    const raw = info.event.extendedProps?.rawEvent as AcademicCalendarEvent | undefined;
    if (!raw) return;
    setSelectedEvent(raw);
    setInitialStartDate(toIsoDateOnly(raw.startDate));
    setInitialEndDate(toIsoDateOnly(raw.endDate));
    setModalError(null);
    modal.openModal();
  };

  const handleSave = async (payload: CreateCalendarEventPayload) => {
    if (!isAdmin) return;
    setIsSubmitting(true);
    setModalError(null);
    setPageSuccess(null);
    try {
      const res = selectedEvent
        ? await updateCalendarEvent(selectedEvent.id, payload)
        : await createCalendarEvent(payload);
      modal.closeModal();
      setPageSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      setModalError(getApiErrorMessage(err, "Failed to save event."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!isAdmin) return;
    setIsSubmitting(true);
    setModalError(null);
    setPageSuccess(null);
    try {
      const res = await deleteCalendarEvent(id);
      modal.closeModal();
      setPageSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      setModalError(getApiErrorMessage(err, "Failed to delete event."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageMeta title="Academic Calendar | Madrassa MIS" description="Academic calendar." />
      <PageBreadcrumb pageTitle="Academic Calendar" />

      <div className="space-y-5">
        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <CalendarToolbarBar
          isAdmin={isAdmin}
          typeFilter={typeFilter}
          onTypeChange={setTypeFilter}
          sessionFilter={sessionFilter}
          onSessionChange={setSessionFilter}
          sessions={sessions}
          onAddClick={() => {
            if (!isAdmin) return;
            setSelectedEvent(null);
            setInitialStartDate(getLocalIsoDate());
            setInitialEndDate("");
            setModalError(null);
            modal.openModal();
          }}
        />

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3" data-color-scheme={theme}>
          {isLoading && (
            <div className="border-b border-gray-100 bg-brand-50/60 px-5 py-2 text-xs font-medium text-brand-600 dark:border-gray-800 dark:bg-brand-500/10 dark:text-brand-400">
              Loading events...
            </div>
          )}
          <div className="custom-calendar relative p-2 sm:p-4" data-color-scheme={theme}>
            <FullCalendar
              key={dir}
              ref={calendarRef}
              plugins={[themePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin, multiMonthPlugin]}
              initialView="dayGridMonth"
              direction={dir}
              headerToolbar={{ start: "prev,next today", center: "title", end: "dayGridMonth,timeGridWeek,multiMonthYear" }}
              height="auto"
              selectable={isAdmin}
              editable={false}
              events={fcEvents}
              select={handleDateSelect}
              eventClick={handleEventClick}
              datesSet={(arg) => {
                const fromDate = arg.startStr.slice(0, 10);
                const rawEnd = shiftIsoDate(arg.endStr.slice(0, 10), -1);
                const maxEnd = shiftIsoDate(fromDate, 364);
                const toDate = rawEnd > maxEnd ? maxEnd : rawEnd;
                setVisibleRange((prev) =>
                  prev && prev.fromDate === fromDate && prev.toDate === toDate
                    ? prev
                    : { fromDate, toDate },
                );
              }}
              eventContent={(eventInfo: EventDisplayInfo) => <CalendarEventItem eventInfo={eventInfo} />}
            />
          </div>
        </div>
      </div>

      {isAdmin ? (
        <AcademicCalendarEventModal
          key={`${modal.isOpen ? "open" : "closed"}-${selectedEvent?.id ?? "new"}-${initialStartDate}-${initialEndDate}`}
          isOpen={modal.isOpen}
          onClose={modal.closeModal}
          selectedEvent={selectedEvent}
          initialStartDate={initialStartDate}
          initialEndDate={initialEndDate}
          sessions={sessions}
          isSubmitting={isSubmitting}
          errorMessage={modalError}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      ) : (
        <CalendarEventReadOnlyModal
          event={modal.isOpen ? selectedEvent : null}
          onClose={modal.closeModal}
        />
      )}
    </div>
  );
}
