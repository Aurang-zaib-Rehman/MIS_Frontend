import React, { useId, useState } from "react";
import Label from "@/components/form/Label";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import { cn } from "@/utils";
import {
  INPUT_PRESET_DEFAULTS,
  applyInputMask,
  detectInjectionPattern,
  sanitizeString,
  validateAndSanitizeField,
  type FieldRule,
  type FieldValidationResult,
  type InputPreset,
} from "@/utils/security";

export interface SecureInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange" | "min" | "max" | "pattern"
  > {
  label?: string;
  preset?: InputPreset;
  value: string;
  onValueChange: (value: string, validation: FieldValidationResult) => void;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  patternMessage?: string;
  skipInjectionCheck?: boolean;
  sanitizeOnChange?: boolean;
  validateOnBlur?: boolean;
  showCharCount?: boolean;
  showPasswordToggle?: boolean;
  alphabeticOnly?: boolean;
  hint?: string;
  error?: string;
  success?: boolean;
  containerClassName?: string;
}

export const SecureInput: React.FC<SecureInputProps> = ({
  id,
  label,
  preset = "plainText",
  value,
  onValueChange,
  required = false,
  minLength,
  maxLength,
  min,
  max,
  pattern,
  patternMessage,
  skipInjectionCheck = false,
  sanitizeOnChange = true,
  validateOnBlur = true,
  showCharCount = false,
  showPasswordToggle = true,
  alphabeticOnly = false,
  hint,
  error: externalError,
  success = false,
  disabled = false,
  type,
  className,
  containerClassName,
  onBlur,
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id ?? `secure-input-${generatedId}`;
  const feedbackId = `${inputId}-feedback`;

  const [internalError, setInternalError] = useState<string | undefined>();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const presetDefaults = INPUT_PRESET_DEFAULTS[preset];
  const effectiveMaxLength = maxLength ?? presetDefaults.maxLength;
  const isPassword = preset === "password";

  const resolvedType = isPassword
    ? passwordVisible
      ? "text"
      : "password"
    : type ??
      (preset === "email"
        ? "email"
        : preset === "phone" || preset === "pkPhone"
          ? "tel"
          : "text");

  const resolvedInputMode =
    rest.inputMode ??
    (preset === "numeric" || preset === "integer" || preset === "cnic"
      ? "numeric"
      : preset === "decimal"
        ? "decimal"
        : preset === "phone" || preset === "pkPhone"
          ? "tel"
          : undefined);

  const buildRule = (): FieldRule => ({
    preset,
    required,
    minLength,
    maxLength: effectiveMaxLength,
    min,
    max,
    pattern,
    patternMessage,
    label: label ?? "This field",
    skipInjectionCheck,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    if (isPassword) {
      const cleaned = raw.replace(/\0/g, "").slice(0, effectiveMaxLength);
      const validation = validateAndSanitizeField(cleaned, buildRule());
      if (internalError && validation.valid) {
        setInternalError(undefined);
      }
      onValueChange(cleaned, validation);
      return;
    }

    // Check raw input for injection signatures immediately so malicious pastes are flagged
    if (!skipInjectionCheck) {
      const inj = detectInjectionPattern(raw);
      if (!inj.safe) {
        const sanitized = sanitizeString(raw, {
          maxLength: effectiveMaxLength,
          allowNewlines: false,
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

    const sanitizedRaw = sanitizeOnChange
      ? sanitizeString(raw, {
          maxLength: effectiveMaxLength * 2,
          allowNewlines: false,
          trim: false,
        })
      : raw;

    const allowNegative = min !== undefined ? min < 0 : false;
    const nextValue = applyInputMask(sanitizedRaw, preset, {
      alphabeticOnly,
      allowNegative,
    }).slice(0, effectiveMaxLength);

    const validation = validateAndSanitizeField(nextValue, {
      ...buildRule(),
      trim: false,
    });

    if (internalError && validation.valid) {
      setInternalError(undefined);
    }

    onValueChange(nextValue, validation);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (validateOnBlur) {
      const validation = validateAndSanitizeField(value, buildRule());
      setInternalError(validation.valid ? undefined : validation.error);

      if (!isPassword && typeof validation.sanitized === "string") {
        if (validation.sanitized !== value) {
          onValueChange(validation.sanitized, validation);
        }
      } else if (
        (preset === "numeric" || preset === "integer" || preset === "decimal") &&
        validation.valid &&
        value.trim() !== ""
      ) {
        const normalizedStr = String(validation.sanitized);
        if (normalizedStr !== value) {
          onValueChange(normalizedStr, validation);
        }
      }
    }

    onBlur?.(e);
  };

  const activeError = externalError ?? internalError;
  const hasError = Boolean(activeError);
  const showToggleBtn = isPassword && showPasswordToggle;

  return (
    <div className={cn("w-full", containerClassName)}>
      {(label || showCharCount) && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {label ? (
            <Label htmlFor={inputId} className="mb-0">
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

          {showCharCount && effectiveMaxLength && (
            <span
              className={cn(
                "text-theme-xs tabular-nums",
                value.length >= effectiveMaxLength
                  ? "font-medium text-warning-600 dark:text-warning-400"
                  : "text-gray-400 dark:text-gray-500",
              )}
            >
              {value.length}/{effectiveMaxLength}
            </span>
          )}
        </div>
      )}

      <div className="relative">
        <input
          id={inputId}
          type={resolvedType}
          inputMode={resolvedInputMode}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          maxLength={effectiveMaxLength}
          required={required}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={activeError || hint ? feedbackId : undefined}
          className={cn(
            "h-11 w-full appearance-none rounded-lg border py-2.5 ps-4 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30",
            showToggleBtn ? "pe-11" : "pe-4",
            disabled
              ? "cursor-not-allowed border-gray-300 bg-gray-100 text-gray-500 opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
              : hasError
                ? "border-error-500 text-gray-800 focus:border-error-400 focus:ring-error-500/20 dark:border-error-500 dark:text-error-400 dark:focus:border-error-700"
                : success
                  ? "border-success-500 text-gray-800 focus:border-success-400 focus:ring-success-500/20 dark:border-success-500 dark:text-success-400 dark:focus:border-success-700"
                  : "border-gray-300 bg-transparent text-gray-800 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90 dark:focus:border-brand-800",
            className,
          )}
          {...rest}
        />

        {showToggleBtn && (
          <button
            type="button"
            onClick={() => setPasswordVisible((prev) => !prev)}
            disabled={disabled}
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            className="absolute end-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition-colors hover:text-gray-700 focus:outline-hidden dark:text-gray-400 dark:hover:text-gray-200"
          >
            {passwordVisible ? (
              <EyeIcon className="size-5 fill-current" />
            ) : (
              <EyeCloseIcon className="size-5 fill-current" />
            )}
          </button>
        )}
      </div>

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

export default SecureInput;
