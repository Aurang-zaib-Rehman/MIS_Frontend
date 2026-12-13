import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import {
  FormDateInput,
  FormSelect,
  ModalFooter,
} from "@/components/admin/common";
import {
  createAnnouncement,
  getApiErrorMessage,
  toIsoDateOnly,
  updateAnnouncement,
  type Announcement,
  type AnnouncementAudience,
} from "@/services/admin";

const AUDIENCE_OPTIONS = [
  { value: "All", label: "All Users" },
  { value: "Students", label: "Students" },
  { value: "Teachers", label: "Teachers" },
];

interface AnnouncementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editing: Announcement | null;
  onSaved: (message: string) => void;
}

const AnnouncementFormModal: React.FC<AnnouncementFormModalProps> = ({
  isOpen,
  onClose,
  editing,
  onSaved,
}) => {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [content, setContent] = useState(editing?.content ?? "");
  const [targetAudience, setTargetAudience] = useState<AnnouncementAudience>(
    editing?.targetAudience ?? "All",
  );
  const [expiryDate, setExpiryDate] = useState(
    toIsoDateOnly(editing?.expiryDate),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const titleCheck = validateAndSanitizeField(title, {
      preset: "plainText",
      required: true,
      minLength: 3,
      maxLength: 200,
      label: "Title",
    });
    if (!titleCheck.valid) {
      setFormError(titleCheck.error ?? "Enter a valid title.");
      return;
    }

    const contentCheck = validateAndSanitizeField(content, {
      preset: "multilineText",
      required: true,
      minLength: 3,
      maxLength: 5000,
      label: "Content",
    });
    if (!contentCheck.valid) {
      setFormError(contentCheck.error ?? "Enter announcement details.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: String(titleCheck.sanitized),
        content: String(contentCheck.sanitized),
        targetAudience,
        expiryDate: expiryDate || null,
      };
      const res = editing
        ? await updateAnnouncement(editing.id, payload)
        : await createAnnouncement(payload);
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save announcement."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-xl p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {editing ? "Edit Announcement" : "Publish Announcement"}
        </h4>

        {formError && (
          <div className="mt-4">
            <Alert variant="error" title="Validation Error" message={formError} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          <SecureInput
            label="Title"
            preset="plainText"
            required
            minLength={3}
            maxLength={200}
            value={title}
            onValueChange={(val) => {
              setTitle(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. Exam Schedule Released"
            disabled={isSubmitting}
          />

          <SecureTextArea
            label="Content"
            required
            minLength={3}
            maxLength={5000}
            rows={5}
            value={content}
            onValueChange={(val) => {
              setContent(val);
              if (formError) setFormError(null);
            }}
            placeholder="Write the notice details..."
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelect
              label="Target Audience"
              value={targetAudience}
              onChange={(val) =>
                setTargetAudience(val as AnnouncementAudience)
              }
              options={AUDIENCE_OPTIONS}
              disabled={isSubmitting}
            />

            <FormDateInput
              label="Expiry Date (Optional)"
              value={expiryDate}
              onChange={(val) => {
                setExpiryDate(val);
                if (formError) setFormError(null);
              }}
              allowClear
              disabled={isSubmitting}
            />
          </div>
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel={editing ? "Save Changes" : "Publish"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default AnnouncementFormModal;
