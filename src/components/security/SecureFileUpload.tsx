import React, { useEffect, useId, useRef, useState } from "react";
import Label from "@/components/form/Label";
import Badge from "@/components/ui/badge/Badge";
import {
  CheckCircleIcon,
  ErrorIcon,
  FileIcon,
  TrashBinIcon,
  UploadIcon,
} from "@/icons";
import { cn } from "@/utils";
import {
  formatFileSize,
  resolveFileRule,
  validateSecureFile,
  type DetectedFileSignature,
  type FileUploadPreset,
  type FileValidationRule,
} from "@/utils/security";

export interface VerifiedFileMeta {
  safeFilename: string;
  detectedType: DetectedFileSignature;
  originalName: string;
  size: number;
}

export interface SecureFileUploadProps {
  id?: string;
  label?: string;
  preset?: FileUploadPreset;
  customRule?: FileValidationRule;
  required?: boolean;
  disabled?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  onFileValidated: (file: File | null, meta?: VerifiedFileMeta) => void;
  onValidationError?: (error: string) => void;
}

export const SecureFileUpload: React.FC<SecureFileUploadProps> = ({
  id,
  label,
  preset = "DOCUMENT_STRICT",
  customRule,
  required = false,
  disabled = false,
  hint,
  error: externalError,
  className,
  onFileValidated,
  onValidationError,
}) => {
  const generatedId = useId();
  const inputId = id ?? `secure-file-${generatedId}`;
  const feedbackId = `${inputId}-feedback`;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedFile, setVerifiedFile] = useState<File | null>(null);
  const [verifiedMeta, setVerifiedMeta] = useState<VerifiedFileMeta | null>(
    null,
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [internalError, setInternalError] = useState<string | undefined>();

  const activeRule = resolveFileRule(customRule ?? preset);
  const acceptAttr = [
    ...activeRule.allowedMimeTypes,
    ...activeRule.allowedExtensions,
  ].join(",");

  // Clean up object URLs on preview replacement or unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const clearSelection = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setVerifiedFile(null);
    setVerifiedMeta(null);
    setInternalError(undefined);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onFileValidated(null);
  };

  const processCandidateFile = async (candidate: File | undefined) => {
    if (!candidate || disabled) return;

    setIsVerifying(true);
    setInternalError(undefined);

    try {
      const result = await validateSecureFile(candidate, activeRule);

      if (!result.valid || !result.safeFilename || !result.detectedType) {
        const errMsg =
          result.error ?? "Selected file failed security validation.";
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
        }
        setVerifiedFile(null);
        setVerifiedMeta(null);
        setInternalError(errMsg);
        if (inputRef.current) {
          inputRef.current.value = "";
        }
        onFileValidated(null);
        onValidationError?.(errMsg);
        return;
      }

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      const nextPreview =
        result.detectedType === "jpeg" || result.detectedType === "png"
          ? URL.createObjectURL(candidate)
          : null;

      const meta: VerifiedFileMeta = {
        safeFilename: result.safeFilename,
        detectedType: result.detectedType,
        originalName: candidate.name,
        size: candidate.size,
      };

      setPreviewUrl(nextPreview);
      setVerifiedFile(candidate);
      setVerifiedMeta(meta);
      setInternalError(undefined);
      onFileValidated(candidate, meta);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    void processCandidateFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    void processCandidateFile(file);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  const activeError = externalError ?? internalError;
  const hasError = Boolean(activeError);

  const extBadges = activeRule.allowedExtensions.map((ext) =>
    ext.replace(/^\./, "").toUpperCase(),
  );

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <Label htmlFor={inputId}>
          {label}
          {required && (
            <span className="ms-1 text-error-500" aria-hidden="true">
              *
            </span>
          )}
        </Label>
      )}

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-invalid={hasError}
        aria-describedby={activeError || hint ? feedbackId : undefined}
        onClick={() => {
          if (!disabled) inputRef.current?.click();
        }}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition-all duration-200 focus:outline-hidden focus:ring-3",
          disabled
            ? "cursor-not-allowed border-gray-300 bg-gray-100 opacity-50 dark:border-gray-700 dark:bg-gray-800"
            : hasError
              ? "cursor-pointer border-error-500 bg-error-50/40 focus:ring-error-500/20 dark:border-error-500 dark:bg-error-950/20"
              : isDragging
                ? "cursor-pointer border-brand-500 bg-brand-50/60 focus:ring-brand-500/20 dark:border-brand-400 dark:bg-brand-950/30"
                : verifiedFile
                  ? "cursor-pointer border-success-500 bg-success-50/30 focus:ring-success-500/20 dark:border-success-600 dark:bg-success-950/20"
                  : "cursor-pointer border-gray-300 bg-gray-50 hover:border-brand-500 focus:border-brand-500 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-brand-500",
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={acceptAttr}
          disabled={disabled}
          onChange={handleInputChange}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />

        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <UploadIcon className="size-5 text-current" />
        </div>

        <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
          {isVerifying
            ? "Verifying file signature..."
            : isDragging
              ? "Drop file to verify"
              : "Drag & drop file here, or click to browse"}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
          {extBadges.map((ext) => (
            <Badge key={ext} variant="light" color="primary" size="sm">
              {ext}
            </Badge>
          ))}
          <Badge variant="light" color="light" size="sm">
            Max {formatFileSize(activeRule.maxBytes)}
          </Badge>
        </div>
      </div>

      {/* Verified File Summary & Optional Image Preview */}
      {verifiedFile && verifiedMeta && !hasError && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-success-200 bg-white p-3 shadow-theme-xs dark:border-success-900/60 dark:bg-gray-900">
          <div className="flex min-w-0 items-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={verifiedMeta.safeFilename}
                className="size-12 shrink-0 rounded-lg border border-gray-200 object-cover dark:border-gray-700"
              />
            ) : (
              <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                <FileIcon className="size-6" />
              </div>
            )}

            <div className="min-w-0 text-start">
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon className="size-4 shrink-0 text-success-500" />
                <p
                  className="truncate text-sm font-medium text-gray-800 dark:text-white/90"
                  title={verifiedMeta.safeFilename}
                >
                  {verifiedMeta.safeFilename}
                </p>
              </div>
              <p className="mt-0.5 text-theme-xs text-gray-500 dark:text-gray-400">
                Verified {verifiedMeta.detectedType.toUpperCase()} •{" "}
                {formatFileSize(verifiedMeta.size)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearSelection}
            disabled={disabled}
            aria-label={`Remove ${verifiedMeta.safeFilename}`}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-error-500 transition hover:bg-error-50 dark:border-gray-700 dark:text-error-400 dark:hover:bg-error-950/30"
          >
            <TrashBinIcon className="size-4" />
          </button>
        </div>
      )}

      {/* Error or Hint Feedback */}
      {(activeError || hint) && (
        <div
          id={feedbackId}
          role={hasError ? "alert" : undefined}
          className={cn(
            "mt-2 flex items-start gap-1.5 text-theme-xs",
            hasError
              ? "text-error-500 dark:text-error-400"
              : "text-gray-500 dark:text-gray-400",
          )}
        >
          {hasError && <ErrorIcon className="mt-0.5 size-4 shrink-0" />}
          <span>{activeError ?? hint}</span>
        </div>
      )}
    </div>
  );
};

export default SecureFileUpload;
