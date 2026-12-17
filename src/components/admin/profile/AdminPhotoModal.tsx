import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { SecureFileUpload } from "@/components/security";
import { compressAvatarToDataUrl } from "@/utils/imageCompress";

interface AdminPhotoModalProps {
  isOpen: boolean;
  hasCustomPhoto: boolean;
  onClose: () => void;
  onSavePhoto: (
    profilePicture: string | null,
  ) => Promise<{ success: boolean; message?: string; error?: string }>;
  onSaved: (message: string) => void;
}

const AdminPhotoModal: React.FC<AdminPhotoModalProps> = ({
  isOpen,
  hasCustomPhoto,
  onClose,
  onSavePhoto,
  onSaved,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleClose = () => {
    if (isSaving) return;
    setSelectedFile(null);
    setError(null);
    onClose();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a valid JPG or PNG image first.");
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const dataUrl = await compressAvatarToDataUrl(selectedFile);
      const res = await onSavePhoto(dataUrl);
      if (!res.success) {
        setError(res.error ?? "Failed to update profile photo.");
        return;
      }
      setSelectedFile(null);
      onClose();
      onSaved(res.message ?? "Profile photo updated.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not process selected image.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async () => {
    setError(null);
    setIsSaving(true);
    try {
      const res = await onSavePhoto(null);
      if (!res.success) {
        setError(res.error ?? "Failed to remove profile photo.");
        return;
      }
      setSelectedFile(null);
      onClose();
      onSaved(res.message ?? "Profile photo removed.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Update Profile Photo
          </h4>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            Upload a square JPG or PNG portrait. Images are validated and resized automatically.
          </p>
        </div>

        {error && <Alert variant="error" title="Upload Error" message={error} />}

        <SecureFileUpload
          label="Profile Image"
          preset="IMAGE_STRICT"
          disabled={isSaving}
          hint="JPG or PNG up to 2 MB"
          onFileValidated={(file) => {
            setSelectedFile(file);
            if (file) setError(null);
          }}
          onValidationError={(msg) => setError(msg)}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
          <div>
            {hasCustomPhoto && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isSaving}
                onClick={handleRemove}
              >
                Remove Photo
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isSaving}
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || !selectedFile}
            >
              {isSaving ? "Saving..." : "Save Photo"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default AdminPhotoModal;
