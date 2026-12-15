import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Label from "@/components/form/Label";
import { CalenderIcon } from "@/icons";
import { cn } from "@/utils";
import CalendarPopover from "./CalendarPopover";
import { formatDisplayDate, parseIsoDate } from "./calendarPickerUtils";

export interface FormDateInputProps {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  min?: string;
  max?: string;
  error?: string;
  allowClear?: boolean;
  placeholder?: string;
  className?: string;
  containerClassName?: string;
}

const POPOVER_WIDTH = 288;
const POPOVER_HEIGHT = 332;

const FormDateInput: React.FC<FormDateInputProps> = ({
  id,
  label,
  ariaLabel,
  value,
  onChange,
  required = false,
  disabled = false,
  min,
  max,
  error,
  allowClear = false,
  placeholder = "Select date",
  className,
  containerClassName,
}) => {
  const autoId = useId();
  const inputId = id ?? `form-date-${autoId}`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const initialDate = parseIsoDate(value) ?? parseIsoDate(min);
  const now = new Date();
  const [viewYear, setViewYear] = useState(initialDate?.year ?? now.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate?.month ?? now.getMonth());

  const computeCoords = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < POPOVER_HEIGHT && rect.top > POPOVER_HEIGHT;
    const top = openAbove
      ? Math.max(8, rect.top - POPOVER_HEIGHT - 6)
      : Math.min(window.innerHeight - POPOVER_HEIGHT - 8, rect.bottom + 6);
    const maxLeft = Math.max(8, window.innerWidth - POPOVER_WIDTH - 8);
    const left = Math.max(8, Math.min(rect.left, maxLeft));
    setCoords({ top, left });
  }, []);

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      const target = parseIsoDate(value) ?? parseIsoDate(min);
      const today = new Date();
      setViewYear(target?.year ?? today.getFullYear());
      setViewMonth(target?.month ?? today.getMonth());
      computeCoords();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      const node = e.target as Node | null;
      if (
        node &&
        !triggerRef.current?.contains(node) &&
        !popoverRef.current?.contains(node)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    window.addEventListener("resize", computeCoords);
    window.addEventListener("scroll", computeCoords, true);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", computeCoords);
      window.removeEventListener("scroll", computeCoords, true);
    };
  }, [open, computeCoords]);

  const handleSelectDate = (iso: string) => {
    onChange(iso);
    setOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setOpen(false);
  };

  const displayText = formatDisplayDate(value);

  return (
    <div className={containerClassName}>
      {label && (
        <Label htmlFor={inputId}>
          {label}
          {required && <span className="ms-0.5 text-error-500">*</span>}
        </Label>
      )}
      <div className="relative flex items-center gap-2">
        <button
          ref={triggerRef}
          id={inputId}
          type="button"
          disabled={disabled}
          aria-label={!label ? ariaLabel ?? placeholder : undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={toggleOpen}
          className={cn(
            "flex h-11 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3.5 py-2.5 text-left text-sm shadow-theme-xs transition-colors focus:outline-hidden focus:ring-3 dark:bg-gray-900",
            displayText
              ? "text-gray-800 dark:text-white/90"
              : "text-gray-400 dark:text-gray-500",
            error
              ? "border-error-500 focus:border-error-500 focus:ring-error-500/10"
              : "border-gray-300 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700 dark:focus:border-brand-800",
            disabled && "cursor-not-allowed opacity-60",
            className,
          )}
        >
          <span className="truncate">{displayText || placeholder}</span>
          <CalenderIcon className="h-4.5 w-4.5 shrink-0 text-gray-400 dark:text-gray-500" />
        </button>

        {required && !disabled && (
          <input
            type="text"
            tabIndex={-1}
            aria-hidden="true"
            required
            value={value}
            onChange={() => undefined}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
          />
        )}

        {allowClear && value && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="shrink-0 text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Clear
          </button>
        )}
      </div>

      {open && (
        <CalendarPopover
          popoverRef={popoverRef}
          coords={coords}
          viewYear={viewYear}
          viewMonth={viewMonth}
          selectedIso={value}
          min={min}
          max={max}
          canClear={allowClear || !required}
          onChangeView={(y, m) => {
            setViewYear(y);
            setViewMonth(m);
          }}
          onSelectDate={handleSelectDate}
          onClear={handleClear}
        />
      )}

      {error && <p className="mt-1.5 text-xs text-error-500">{error}</p>}
    </div>
  );
};

export default FormDateInput;
