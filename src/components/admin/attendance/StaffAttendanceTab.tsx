import React, { useEffect, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  FormDateInput,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { CheckCircleIcon, GroupIcon } from "@/icons";
import {
  ATTENDANCE_STATUSES,
  getApiErrorMessage,
  getStaffAttendanceDay,
  saveStaffAttendanceDay,
  type AttendanceStatus,
  type StaffAttendanceCounts,
  type StaffAttendanceRow,
} from "@/services/admin";
import StaffMonthlySummaryCard from "./StaffMonthlySummaryCard";

interface StaffDraftEntry {
  status: "" | AttendanceStatus;
  checkIn: string;
  checkOut: string;
}

const STATUS_OPTIONS = ATTENDANCE_STATUSES.map((s) => ({ value: s, label: s }));
const TIME_CLASS =
  "h-9 w-28 rounded-lg border border-gray-300 bg-white px-2 text-xs text-gray-800 disabled:cursor-not-allowed disabled:opacity-45 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

interface StaffAttendanceTabProps {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

const StaffAttendanceTab: React.FC<StaffAttendanceTabProps> = ({
  onSuccess,
  onError,
}) => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState<StaffAttendanceRow[]>([]);
  const [counts, setCounts] = useState<StaffAttendanceCounts>({
    Present: 0, Late: 0, Absent: 0, Leave: 0, notMarked: 0,
  });
  const [draft, setDraft] = useState<Record<number, StaffDraftEntry>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const res = await getStaffAttendanceDay(date);
        if (active) {
          setRows(res.data);
          setCounts(res.counts);
          const init: Record<number, StaffDraftEntry> = {};
          for (const r of res.data) {
            init[r.staffId] = {
              status: r.status ?? "",
              checkIn: r.checkIn ?? "",
              checkOut: r.checkOut ?? "",
            };
          }
          setDraft(init);
        }
      } catch (err: unknown) {
        if (active) onError(getApiErrorMessage(err, "Failed to load staff attendance."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [date, refreshTick, onError]);

  const updateDraft = (staffId: number, patch: Partial<StaffDraftEntry>) => {
    setDraft((prev) => {
      const cur = prev[staffId] ?? { status: "", checkIn: "", checkOut: "" };
      const next = { ...cur, ...patch };
      if (next.status === "Absent" || next.status === "Leave") {
        next.checkIn = "";
        next.checkOut = "";
      }
      return { ...prev, [staffId]: next };
    });
  };

  const handleMarkAllPresent = () => {
    setDraft((prev) => {
      const next = { ...prev };
      for (const r of rows) {
        const cur = prev[r.staffId] ?? { status: "", checkIn: "", checkOut: "" };
        next[r.staffId] = { ...cur, status: "Present" };
      }
      return next;
    });
  };

  const handleSave = async () => {
    const records = rows
      .map((r) => {
        const d = draft[r.staffId];
        if (!d?.status) return null;
        const allowTimes = d.status === "Present" || d.status === "Late";
        return {
          staffId: r.staffId,
          status: d.status,
          checkIn: allowTimes && d.checkIn ? d.checkIn : undefined,
          checkOut: allowTimes && d.checkOut ? d.checkOut : undefined,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (records.length === 0) {
      return onError("Mark at least one staff member before saving.");
    }

    setIsSaving(true);
    try {
      const res = await saveStaffAttendanceDay({ date, records });
      onSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to save attendance."));
    } finally {
      setIsSaving(false);
    }
  };

  const columns: AdminTableColumn<StaffAttendanceRow>[] = [
    {
      key: "staff",
      header: "Staff Member",
      render: (r) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{r.fullName}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{r.designation}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => {
        const cur = draft[r.staffId]?.status ?? "";
        return (
          <FormSelect
            ariaLabel={`Status for ${r.fullName}`}
            value={cur}
            onChange={(v) => updateDraft(r.staffId, { status: v as "" | AttendanceStatus })}
            options={STATUS_OPTIONS}
            emptyOptionLabel="Not Marked"
            containerClassName="w-36"
            className="h-9! py-1! text-xs!"
          />
        );
      },
    },
    {
      key: "checkIn",
      header: "Check In",
      render: (r) => {
        const cur = draft[r.staffId];
        const disabled = !cur?.status || cur.status === "Absent" || cur.status === "Leave";
        return (
          <input
            type="time"
            aria-label={`Check in for ${r.fullName}`}
            disabled={disabled}
            value={cur?.checkIn ?? ""}
            onChange={(e) => updateDraft(r.staffId, { checkIn: e.target.value })}
            className={TIME_CLASS}
          />
        );
      },
    },
    {
      key: "checkOut",
      header: "Check Out",
      render: (r) => {
        const cur = draft[r.staffId];
        const disabled = !cur?.status || cur.status === "Absent" || cur.status === "Leave";
        return (
          <input
            type="time"
            aria-label={`Check out for ${r.fullName}`}
            disabled={disabled}
            value={cur?.checkOut ?? ""}
            onChange={(e) => updateDraft(r.staffId, { checkOut: e.target.value })}
            className={TIME_CLASS}
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <FormDateInput ariaLabel="Attendance date" value={date} onChange={setDate} containerClassName="w-44" />
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge size="sm" color="success">Present: {counts.Present}</Badge>
            <Badge size="sm" color="warning">Late: {counts.Late}</Badge>
            <Badge size="sm" color="error">Absent: {counts.Absent}</Badge>
            <Badge size="sm" color="info">Leave: {counts.Leave}</Badge>
            <Badge size="sm" color="light">Unmarked: {counts.notMarked}</Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" startIcon={<CheckCircleIcon className="size-4 text-success-600" />} onClick={handleMarkAllPresent} disabled={rows.length === 0 || isSaving}>
            Mark All Present
          </Button>
          <Button size="sm" onClick={handleSave} disabled={rows.length === 0 || isSaving}>
            {isSaving ? "Saving..." : "Save Day"}
          </Button>
        </div>
      </div>

      <AdminDataTable columns={columns} rows={rows} rowKey={(r) => r.staffId} isLoading={isLoading} loadingText="Loading staff register..." emptyIcon={<GroupIcon className="size-8" />} emptyTitle="No active staff for this date" />

      <StaffMonthlySummaryCard refreshSignal={refreshTick} />
    </div>
  );
};

export default StaffAttendanceTab;
