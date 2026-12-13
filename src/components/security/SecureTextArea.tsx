import React, { useId, useState } from "react";
import Label from "@/components/form/Label";
import { cn } from "@/utils";
import {
  INPUT_PRESET_DEFAULTS,
  detectInjectionPattern,
  sanitizeString,
  validateAndSanitizeField,
  type FieldRule,
  type FieldValidationResult,
} from "@/utils/security";

export interface SecureTextAreaProps
  extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    "value" | "onChange"
  > {
  label?: string;
  value: string;
  onValueChange: (value: string, validation: FieldValidationResult) => void;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  skipInjectionCheck?: boolean;
  sanitizeOnChange?: boolean;
  validateOnBlur?: boolean;
  showCharCount?: boolean;
  hint?: string;
  error?: string;
  success?: boolean;
  containerClassName?: string;
}

export const SecureTextArea: React.FC<SecureTextAreaProps> = ({
  id,
  label,
  value,
  onValueChange,
  rows = 4,
  required = false,
  minLength,
  maxLength = INPUT_PRESET_DEFAULTS.multilineText.maxLength,
  skipInjectionCheck = false,
  sanitizeOnChange = true,
  validateOnBlur = true,
  showCharCount = true,
  hint,
  error: externalError,
  success = false,
  disabled = false,
  className,
  containerClassName,
  onBlur,
  ...rest
}) => {
  const generatedId = useId();
  const textAreaId = id ?? `secure-textarea-${generatedId}`;
  const feedbackId = `${textAreaId}-feedback`;

  const [internalError, setInternalError] = useState<string | undefined>();

  const buildRule = (): FieldRule => ({
    preset: "multilineText",
    required,
    minLength,
    maxLength,
    label: label ?? "This field",
    skipInjectionCheck,
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const raw = e.target.value;

    if (!skipInjectionCheck) {
      const inj = detectInjectionPattern(raw);
      if (!inj.safe) {
        const sanitized = sanitizeString(raw, {
          maxLength,
          allowNewlines: true,
          trim: false,
        });
        const errMsg = inj.reason ?? "Unsafe input pattern detected.";
        setInternalError(errMsg);
        onValueChange(sanitized, {
          valid: false,
          sanitized,
          error: errMsg,
        });
        return;
      }
    }

    const nextValue = sanitizeOnChange
      ? sanitizeString(raw, {
          maxLength,
          allowNewlines: true,
          trim: false,
        })
      : raw.slice(0, maxLength);

    const validation = validateAndSanitizeField(nextValue, {
      ...buildRule(),
      trim: false,
    });

    if (internalError && validation.valid) {
      setInternalError(undefined);
    }

    onValueChange(nextValue, validation);
  };

  const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    if (validateOnBlur) {
      const validation = validateAndSanitizeField(value, buildRule());
      setInternalError(validation.valid ? undefined : validation.error);

      if (
        typeof validation.sanitized === "string" &&
        validation.sanitized !== value
      ) {
        onValueChange(validation.sanitized, validation);
      }
    }

    onBlur?.(e);
  };

  const activeError = externalError ?? internalError;
  const hasError = Boolean(activeError);

  return (
    <div className={cn("w-full", containerClassName)}>
      {(label || showCharCount) && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {label ? (
            <Label htmlFor={textAreaId} className="mb-0">
              {label}
              {required && (
                <span className="ms-1 text-error-500" aria-hidden="true">
                  *
                </span>
              )}
            </Label>
          ) : (
            <span />
          )}

          {showCharCount && maxLength && (
            <span
              className={cn(
                "text-theme-xs tabular-nums",
                value.length >= maxLength
                  ? "font-medium text-warning-600 dark:text-warning-400"
                  : "text-gray-400 dark:text-gray-500",
              )}
            >
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}

      <textarea
        id={textAreaId}
        rows={rows}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        maxLength={maxLength}
        required={required}
        disabled={disabled}
        aria-invalid={hasError}
        aria-describedby={activeError || hint ? feedbackId : undefined}
        className={cn(
          "w-full rounded-lg border ps-4 pe-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30",
          disabled
            ? "cursor-not-allowed border-gray-300 bg-gray-100 text-gray-500 opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
            : hasError
              ? "border-error-500 bg-transparent text-gray-900 focus:border-error-400 focus:ring-error-500/20 dark:border-error-500 dark:text-error-400 dark:focus:border-error-700"
              : success
                ? "border-success-500 bg-transparent text-gray-900 focus:border-success-400 focus:ring-success-500/20 dark:border-success-500 dark:text-success-400 dark:focus:border-success-700"
                : "border-gray-300 bg-transparent text-gray-900 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90 dark:focus:border-brand-800",
          className,
        )}
        {...rest}
      />

      {(activeError || hint) && (
        <p
          id={feedbackId}
          role={hasError ? "alert" : undefined}
          className={cn(
            "mt-1.5 text-theme-xs",
            hasError
              ? "text-error-500 dark:text-error-400"
              : success
                ? "text-success-600 dark:text-success-400"
                : "text-gray-500 dark:text-gray-400",
          )}
        >
          {activeError ?? hint}
        </p>
      )}
    </div>
  );
};

export default SecureTextArea;
