import React, { useId } from "react";
import Label from "@/components/form/Label";
import { cn } from "@/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormSelectProps {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  emptyOptionLabel?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  containerClassName?: string;
}

const FormSelect: React.FC<FormSelectProps> = ({
  id,
  label,
  ariaLabel,
  value,
  onChange,
  options,
  emptyOptionLabel,
  required = false,
  disabled = false,
  error,
  className,
  containerClassName,
}) => {
  const autoId = useId();
  const selectId = id ?? `form-select-${autoId}`;

  return (
    <div className={containerClassName}>
      {label && (
        <Label htmlFor={selectId}>
          {label}
          {required && <span className="ms-0.5 text-error-500">*</span>}
        </Label>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-label={!label ? ariaLabel : undefined}
          required={required}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "h-11 w-full appearance-none rounded-lg border bg-white py-2.5 ps-3.5 pe-10 text-sm text-gray-800 shadow-theme-xs focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90",
            error
              ? "border-error-500 focus:border-error-500 focus:ring-error-500/10"
              : "border-gray-300 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700 dark:focus:border-brand-800",
            disabled && "cursor-not-allowed opacity-60",
            className,
          )}
        >
          {emptyOptionLabel !== undefined && (
            <option value="">{emptyOptionLabel}</option>
          )}
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
            >
              {opt.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-e-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M4.79175 8.02075L10.0001 13.2291L15.2084 8.02075"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-error-500">{error}</p>
      )}
    </div>
  );
};

export default FormSelect;
