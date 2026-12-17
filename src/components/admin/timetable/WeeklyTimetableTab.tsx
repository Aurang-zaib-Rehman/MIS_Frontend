import React, { useEffect, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  ConfirmDialog,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { CloseLineIcon, PencilIcon, PlusIcon, TimeIcon } from "@/icons";
import {
  DAY_OF_WEEK_OPTIONS,
  deactivateTimetableSlot,
  getApiErrorMessage,
  listTimetableSlots,
  type AcademicSession,
  type Course,
  type Darja,
  type PaginationMeta,
  type Room,
  type StaffMember,
  type TimetableSlot,
} from "@/services/admin";
import TimetableSlotModal from "./TimetableSlotModal";

const ACTIVE_OPTIONS = [
  { value: "true", label: "Active Slots" },
  { value: "false", label: "History (Inactive)" },
];

interface WeeklyTimetableTabProps {
  sessions: AcademicSession[];
  darjas: Darja[];
  courses: Course[];
  teachers: StaffMember[];
  rooms: Room[];
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

const WeeklyTimetableTab: React.FC<WeeklyTimetableTabProps> = ({
  sessions,
  darjas,
  courses,
  teachers,
  rooms,
  onSuccess,
  onError,
}) => {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1, limit: 20, total: 0, totalPages: 1,
  });
  const [darjaFilter, setDarjaFilter] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [roomFilter, setRoomFilter] = useState("");
  const [dayFilter, setDayFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("true");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const slotModal = useModal();
  const [editingSlot, setEditingSlot] = useState<TimetableSlot | null>(null);
  const [deactivating, setDeactivating] = useState<TimetableSlot | null>(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const res = await listTimetableSlots({
          darjaId: darjaFilter ? Number(darjaFilter) : undefined,
          staffId: teacherFilter ? Number(teacherFilter) : undefined,
          roomId: roomFilter ? Number(roomFilter) : undefined,
          dayOfWeek: dayFilter ? Number(dayFilter) : undefined,
          active: activeFilter === "true",
          page,
          limit: 20,
        });
        if (active) {
          setSlots(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) onError(getApiErrorMessage(err, "Failed to load timetable."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [darjaFilter, teacherFilter, roomFilter, dayFilter, activeFilter, page, refreshTick, onError]);

  const handleDeactivate = async () => {
    if (!deactivating) return;
    setIsDeactivating(true);
    try {
      const res = await deactivateTimetableSlot(deactivating.id);
      setDeactivating(null);
      onSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to deactivate slot."));
      setDeactivating(null);
    } finally {
      setIsDeactivating(false);
    }
  };

  const columns: AdminTableColumn<TimetableSlot>[] = [
    {
      key: "schedule",
      header: "Day & Time",
      render: (s) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">
            {s.dayName} (P{s.periodNumber})
          </div>
          <div className="font-mono text-xs text-gray-500 dark:text-gray-400">
            {s.startTime} to {s.endTime}
          </div>
        </div>
      ),
    },
    {
      key: "subject",
      header: "Subject / Darja",
      render: (s) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{s.subject.title}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{s.darja.name}</div>
        </div>
      ),
    },
    {
      key: "teacher",
      header: "Teacher",
      render: (s) => <span className="text-sm text-gray-700 dark:text-gray-300">{s.teacher.fullName}</span>,
    },
    {
      key: "room",
      header: "Room",
      render: (s) => <Badge size="sm" color="info">{s.room.name}</Badge>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <Badge size="sm" color={s.isActive ? "success" : "light"}>{s.isActive ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (s) =>
        s.isActive ? (
          <div className="inline-flex items-center gap-1.5">
            <Button size="sm" variant="outline" startIcon={<PencilIcon className="size-3.5" />} onClick={() => { setEditingSlot(s); slotModal.openModal(); }} className="py-1.5! px-2.5! text-xs!">
              Change
            </Button>
            <Button size="sm" variant="outline" startIcon={<CloseLineIcon className="size-3.5 text-error-500" />} onClick={() => setDeactivating(s)} className="py-1.5! px-2.5! text-xs! text-error-600! dark:text-error-400!">
              Stop
            </Button>
          </div>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <FormSelect ariaLabel="Filter by Darja" value={darjaFilter} onChange={(v) => { setDarjaFilter(v); setPage(1); }} options={darjas.map((d) => ({ value: String(d.id), label: d.name }))} emptyOptionLabel="All Darjas" containerClassName="w-40" />
          <FormSelect ariaLabel="Filter by teacher" value={teacherFilter} onChange={(v) => { setTeacherFilter(v); setPage(1); }} options={teachers.map((t) => ({ value: String(t.id), label: t.fullName }))} emptyOptionLabel="All Teachers" containerClassName="w-44" />
          <FormSelect ariaLabel="Filter by room" value={roomFilter} onChange={(v) => { setRoomFilter(v); setPage(1); }} options={rooms.map((r) => ({ value: String(r.id), label: r.name }))} emptyOptionLabel="All Rooms" containerClassName="w-36" />
          <FormSelect ariaLabel="Filter by day" value={dayFilter} onChange={(v) => { setDayFilter(v); setPage(1); }} options={DAY_OF_WEEK_OPTIONS} emptyOptionLabel="All Days" containerClassName="w-36" />
          <FormSelect ariaLabel="Filter by active" value={activeFilter} onChange={(v) => { setActiveFilter(v); setPage(1); }} options={ACTIVE_OPTIONS} containerClassName="w-40" />
        </div>

        <Button size="sm" startIcon={<PlusIcon className="size-4" />} onClick={() => { setEditingSlot(null); slotModal.openModal(); }}>
          Add Slot
        </Button>
      </div>

      <AdminDataTable columns={columns} rows={slots} rowKey={(s) => s.id} isLoading={isLoading} loadingText="Loading timetable..." emptyIcon={<TimeIcon className="size-8" />} emptyTitle="No timetable slots" emptyDescription="Add weekly slots for assigned subjects." pagination={pagination} onPageChange={setPage} itemLabel="slots" />

      <TimetableSlotModal
        key={`${slotModal.isOpen ? "open" : "closed"}-${editingSlot?.id ?? "new"}`}
        isOpen={slotModal.isOpen}
        onClose={slotModal.closeModal}
        editingSlot={editingSlot}
        sessions={sessions}
        darjas={darjas}
        courses={courses}
        rooms={rooms}
        existingSlots={slots}
        onSaved={(msg) => { onSuccess(msg); setRefreshTick((t) => t + 1); }}
      />

      <ConfirmDialog
        isOpen={Boolean(deactivating)}
        onClose={() => setDeactivating(null)}
        onConfirm={handleDeactivate}
        title="Deactivate Timetable Slot?"
        message={`Stop ${deactivating?.subject.title ?? ""} on ${deactivating?.dayName ?? ""}? Past records remain intact.`}
        confirmLabel="Deactivate"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
};

export default WeeklyTimetableTab;
