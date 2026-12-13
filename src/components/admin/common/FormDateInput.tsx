import React, { useId } from "react";
import Label from "@/components/form/Label";
import { cn } from "@/utils";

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
  className?: string;
  containerClassName?: string;
}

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
  className,
  containerClassName,
}) => {
  const autoId = useId();
  const inputId = id ?? `form-date-${autoId}`;

  return (
    <div className={containerClassName}>
      {label && (
        <Label htmlFor={inputId}>
          {label}
          {required && <span className="ms-0.5 text-error-500">*</span>}
        </Label>
      )}
      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="date"
          aria-label={!label ? ariaLabel : undefined}
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "h-11 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90",
            error
              ? "border-error-500 focus:border-error-500 focus:ring-error-500/10"
              : "border-gray-300 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700 dark:focus:border-brand-800",
            disabled && "cursor-not-allowed opacity-60",
            className,
          )}
        />
        {allowClear && value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="shrink-0 text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Clear
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-error-500">{error}</p>
      )}
    </div>
  );
};

export default FormDateInput;
