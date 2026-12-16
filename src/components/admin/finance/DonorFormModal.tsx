import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { formatPakistaniPhone, validateAndSanitizeField } from "@/utils/security";
import { FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createDonor,
  DONOR_TYPES,
  getApiErrorMessage,
  updateDonor,
  type DonorRecord,
  type DonorType,
} from "@/services/admin";

interface DonorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingDonor: DonorRecord | null;
  onSaved: (message: string) => void;
}

const DonorFormModal: React.FC<DonorFormModalProps> = ({
  isOpen,
  onClose,
  editingDonor,
  onSaved,
}) => {
  const [donorName, setDonorName] = useState("");
  const [donorType, setDonorType] = useState<DonorType>("Individual");
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setFormError(null);
      if (editingDonor) {
        setDonorName(editingDonor.donorName);
        setDonorType(editingDonor.donorType);
        setContact(
          editingDonor.contact ? formatPakistaniPhone(editingDonor.contact) : "",
        );
        setAddress(editingDonor.address ?? "");
      } else {
        setDonorName("");
        setDonorType("Individual");
        setContact("");
        setAddress("");
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, editingDonor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const nameCheck = validateAndSanitizeField(donorName, {
      preset: donorType === "Individual" ? "personName" : "plainText",
      required: true,
      minLength: 2,
      maxLength: 150,
      label: "Donor Name",
    });
    if (!nameCheck.valid) {
      setFormError(nameCheck.error ?? "Donor name must be at least 2 characters.");
      return;
    }
    let cleanContact: string | null = null;
    if (contact.trim()) {
      const phoneCheck = validateAndSanitizeField(contact, {
        preset: "pkPhone",
        label: "Contact Phone",
      });
      if (!phoneCheck.valid) {
        setFormError(phoneCheck.error ?? "Enter a valid Pakistani phone number.");
        return;
      }
      cleanContact = String(phoneCheck.sanitized);
    }
    setIsSubmitting(true);
    try {
      const payload = {
        donorName: String(nameCheck.sanitized),
        donorType,
        contact: cleanContact,
        address: address.trim() || null,
      };
      const res = editingDonor
        ? await updateDonor(editingDonor.id, payload)
        : await createDonor(payload);
      onSaved(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save donor."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-md p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        {editingDonor ? "Edit Donor" : "Add Donor"}
      </h4>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <SecureInput
          label="Donor Name"
          preset={donorType === "Individual" ? "personName" : "plainText"}
          maxLength={150}
          required
          value={donorName}
          onValueChange={setDonorName}
        />

        <FormSelect
          label="Donor Type"
          required
          value={donorType}
          onChange={(v) => setDonorType(v as DonorType)}
          options={DONOR_TYPES.map((t) => ({ value: t, label: t }))}
        />

        <SecureInput
          label="Contact Phone (Optional)"
          preset="pkPhone"
          value={contact}
          onValueChange={setContact}
          placeholder="0300-1234567"
        />

        <SecureTextArea
          label="Address (Optional)"
          rows={2}
          maxLength={300}
          value={address}
          onValueChange={setAddress}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel={editingDonor ? "Save Changes" : "Create Donor"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default DonorFormModal;
