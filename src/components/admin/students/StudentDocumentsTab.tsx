import React, { useState } from "react";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { SecureFileUpload } from "@/components/security";
import {
  ApiErrorAlert,
  EmptyState,
  FormSelect,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { DownloadIcon, EyeIcon, FileIcon, UploadIcon } from "@/icons";
import type { FileValidationRule } from "@/utils/security";
import {
  MAX_CERTIFICATE_BYTES,
  openDataUrlInNewTab,
  prepareDocumentDataUrl,
} from "@/utils/imageCompress";
import {
  formatDisplayDate,
  getApiErrorMessage,
  listStudentDocuments,
  uploadStudentDocument,
  type StudentDocumentRecord,
  type StudentRecord,
} from "@/services/admin";

const DOC_TYPE_OPTIONS = [
  { value: "Previous Certificate", label: "Previous Certificate" },
  { value: "Form-B", label: "Form-B / CNIC Copy" },
  { value: "Birth Certificate", label: "Birth Certificate" },
  { value: "Character Certificate", label: "Character Certificate" },
  { value: "Other Document", label: "Other Document" },
];

const DOCUMENT_RULE: FileValidationRule = {
  allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png"],
  allowedExtensions: [".pdf", ".jpg", ".jpeg", ".png"],
  maxBytes: MAX_CERTIFICATE_BYTES,
  label: "PDF, JPG, or PNG document (max 1.5 MB)",
};

interface StudentDocumentsTabProps {
  student: StudentRecord;
  onUploaded: (message: string) => void;
}

const StudentDocumentsTab: React.FC<StudentDocumentsTabProps> = ({
  student,
  onUploaded,
}) => {
  const { data: docs, loading, error, reload } = useAsyncQuery(
    () => listStudentDocuments(student.id),
    [student.id],
  );
  const [documentType, setDocumentType] = useState("Previous Certificate");
  const [file, setFile] = useState<File | null>(null);
  const [uploadKey, setUploadKey] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setUploadError("Please select a valid PDF, JPG, or PNG file.");
      return;
    }
    setUploadError(null);
    setIsUploading(true);
    try {
      const fileDataUrl = await prepareDocumentDataUrl(file);
      const res = await uploadStudentDocument(student.id, {
        documentType,
        fileDataUrl,
      });
      setFile(null);
      setUploadKey((k) => k + 1);
      reload();
      onUploaded(res.message);
    } catch (err: unknown) {
      setUploadError(getApiErrorMessage(err, "Failed to upload document."));
    } finally {
      setIsUploading(false);
    }
  };

  const getDownloadFilename = (doc: StudentDocumentRecord) => {
    const ext = doc.fileDataUrl.startsWith("data:application/pdf") ? "pdf" : "jpg";
    const safeType = doc.documentType.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    return `${student.admissionNo}_${safeType}_${doc.id}.${ext}`;
  };

  return (
    <div className="space-y-5">
      <ApiErrorAlert error={error} title="Unable to load documents" onRetry={reload} />

      <div className="space-y-3">
        <h5 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          Uploaded Documents ({docs?.length ?? 0})
        </h5>

        {loading && !docs ? (
          <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading documents...
          </p>
        ) : !docs || docs.length === 0 ? (
          <EmptyState
            icon={<FileIcon className="size-7" />}
            title="No documents uploaded"
            description="Upload a previous certificate or student document below."
          />
        ) : (
          <div className="space-y-2.5">
            {docs.map((doc) => {
              const isPdf = doc.fileDataUrl.startsWith("data:application/pdf");
              return (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    {isPdf ? (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400">
                        <FileIcon className="size-5" />
                      </div>
                    ) : (
                      <img
                        src={doc.fileDataUrl}
                        alt={doc.documentType}
                        className="h-11 w-11 shrink-0 rounded-lg border border-gray-200 object-cover dark:border-gray-700"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {doc.documentType}
                        </span>
                        <Badge size="sm" color={isPdf ? "error" : "info"}>
                          {isPdf ? "PDF" : "IMAGE"}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Uploaded {formatDisplayDate(doc.uploadedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      startIcon={<EyeIcon className="size-4" />}
                      onClick={() => openDataUrlInNewTab(doc.fileDataUrl)}
                      className="py-1.5! px-3! text-xs!"
                    >
                      View
                    </Button>
                    <a
                      href={doc.fileDataUrl}
                      download={getDownloadFilename(doc)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.03]"
                    >
                      <DownloadIcon className="size-4" />
                      Download
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <form
        onSubmit={handleUpload}
        className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40"
      >
        <h5 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          Upload Document
        </h5>
        {uploadError && <Alert variant="error" title="Upload Error" message={uploadError} />}
        <FormSelect
          label="Document Type"
          required
          value={documentType}
          onChange={setDocumentType}
          options={DOC_TYPE_OPTIONS}
          disabled={isUploading}
        />
        <SecureFileUpload
          key={uploadKey}
          label="Select File"
          customRule={DOCUMENT_RULE}
          disabled={isUploading}
          hint="PDF, JPG, or PNG up to 1.5 MB"
          onFileValidated={(f) => {
            setFile(f);
            if (f) setUploadError(null);
          }}
          onValidationError={(msg) => setUploadError(msg)}
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={isUploading || !file}
            startIcon={<UploadIcon className="size-4" />}
          >
            {isUploading ? "Uploading..." : "Upload Document"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default StudentDocumentsTab;
