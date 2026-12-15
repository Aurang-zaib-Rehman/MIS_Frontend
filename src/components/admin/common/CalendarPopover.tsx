import React, { useMemo } from "react";
import { createPortal } from "react-dom";
import { ChevronLeftIcon } from "@/icons";
import { cn } from "@/utils";
import {
  buildMonthGrid,
  buildYearOptions,
  getTodayIso,
  isDateOutOfRange,
  MONTH_NAMES,
  WEEKDAY_LABELS,
} from "./calendarPickerUtils";

interface CalendarPopoverProps {
  popoverRef: React.RefObject<HTMLDivElement | null>;
  coords: { top: number; left: number };
  viewYear: number;
  viewMonth: number;
  selectedIso: string;
  min?: string;
  max?: string;
  canClear: boolean;
  onChangeView: (year: number, month: number) => void;
  onSelectDate: (iso: string) => void;
  onClear: () => void;
}

const CalendarPopover: React.FC<CalendarPopoverProps> = ({
  popoverRef,
  coords,
  viewYear,
  viewMonth,
  selectedIso,
  min,
  max,
  canClear,
  onChangeView,
  onSelectDate,
  onClear,
}) => {
  const todayIso = useMemo(() => getTodayIso(), []);
  const todayDisabled = isDateOutOfRange(todayIso, min, max);
  const years = useMemo(() => buildYearOptions(min, max, viewYear), [min, max, viewYear]);
  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, min, max),
    [viewYear, viewMonth, min, max],
  );

  const shiftMonth = (delta: number) => {
    const dt = new Date(viewYear, viewMonth + delta, 1);
    onChangeView(dt.getFullYear(), dt.getMonth());
  };

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Choose date"
      style={{ top: coords.top, left: coords.left }}
      className="fixed z-[100000] w-72 rounded-xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-700 dark:bg-gray-900"
    >
      <div className="mb-2.5 flex items-center justify-between gap-1.5">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => shiftMonth(-1)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>

        <div className="flex flex-1 items-center gap-1.5">
          <select
            aria-label="Select month"
            value={viewMonth}
            onChange={(e) => onChangeView(viewYear, Number(e.target.value))}
            className="h-8 flex-1 rounded-lg border border-gray-200 bg-white px-2 text-xs font-medium text-gray-800 focus:border-brand-400 focus:outline-hidden dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Select year"
            value={viewYear}
            onChange={(e) => onChangeView(Number(e.target.value), viewMonth)}
            className="h-8 w-20 rounded-lg border border-gray-200 bg-white px-1.5 text-xs font-medium text-gray-800 focus:border-brand-400 focus:outline-hidden dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          aria-label="Next month"
          onClick={() => shiftMonth(1)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <ChevronLeftIcon className="h-4 w-4 rotate-180" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center">
        {WEEKDAY_LABELS.map((day) => (
          <span
            key={day}
            className="py-1 text-[11px] font-semibold text-gray-400 dark:text-gray-500"
          >
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((cell) => {
          const isSelected = cell.iso === selectedIso;
          const isToday = cell.iso === todayIso;
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={cell.disabled}
              onClick={() => onSelectDate(cell.iso)}
              className={cn(
                "flex h-8 w-full items-center justify-center rounded-lg text-xs font-medium transition-colors",
                isSelected
                  ? "bg-brand-500 text-white hover:bg-brand-600"
                  : cell.disabled
                    ? "cursor-not-allowed text-gray-300 dark:text-gray-700"
                    : cell.inCurrentMonth
                      ? "text-gray-700 hover:bg-brand-50 hover:text-brand-600 dark:text-gray-200 dark:hover:bg-brand-500/15 dark:hover:text-brand-300"
                      : "text-gray-400 hover:bg-gray-100 dark:text-gray-600 dark:hover:bg-gray-800",
                isToday && !isSelected && "ring-1 ring-brand-400 dark:ring-brand-500",
              )}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2 dark:border-gray-800">
        <button
          type="button"
          disabled={todayDisabled}
          onClick={() => onSelectDate(todayIso)}
          className="text-xs font-medium text-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 dark:text-brand-400"
        >
          Today
        </button>
        {canClear && selectedIso && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Clear
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default CalendarPopover;
