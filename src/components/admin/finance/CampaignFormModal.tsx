import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, ModalFooter } from "@/components/admin/common";
import {
  createCampaign,
  getApiErrorMessage,
  toIsoDateOnly,
  updateCampaign,
  type CampaignRecord,
} from "@/services/admin";

interface CampaignFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCampaign: CampaignRecord | null;
  onSaved: (message: string) => void;
}

const CampaignFormModal: React.FC<CampaignFormModalProps> = ({
  isOpen,
  onClose,
  editingCampaign,
  onSaved,
}) => {
  const [campaignTitle, setCampaignTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setFormError(null);
      if (editingCampaign) {
        setCampaignTitle(editingCampaign.campaignTitle);
        setTargetAmount(String(editingCampaign.targetAmount));
        setStartDate(toIsoDateOnly(editingCampaign.startDate));
        setEndDate(toIsoDateOnly(editingCampaign.endDate));
        setDescription(editingCampaign.description ?? "");
      } else {
        setCampaignTitle("");
        setTargetAmount("");
        setStartDate(new Date().toISOString().slice(0, 10));
        setEndDate("");
        setDescription("");
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, editingCampaign]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedTarget = Number(targetAmount);
    if (campaignTitle.trim().length < 3) {
      setFormError("Campaign title must be at least 3 characters.");
      return;
    }
    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setFormError("Target amount must be greater than 0.");
      return;
    }
    if (endDate && endDate < startDate) {
      setFormError("End date cannot be before start date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        campaignTitle: campaignTitle.trim(),
        targetAmount: parsedTarget,
        startDate,
        endDate: endDate || null,
        description: description.trim() || null,
      };
      const res = editingCampaign
        ? await updateCampaign(editingCampaign.id, payload)
        : await createCampaign(payload);
      onSaved(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save campaign."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      className="max-w-lg p-6 sm:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        {editingCampaign ? "Edit Campaign" : "Create Fundraising Campaign"}
      </h4>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <SecureInput
          label="Campaign Title"
          preset="plainText"
          maxLength={200}
          required
          value={campaignTitle}
          onValueChange={setCampaignTitle}
        />

        <SecureInput
          label="Target Amount (PKR)"
          preset="decimal"
          required
          value={targetAmount}
          onValueChange={setTargetAmount}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormDateInput
            label="Start Date"
            required
            value={startDate}
            onChange={setStartDate}
          />
          <FormDateInput
            label="End Date (Optional)"
            min={startDate || undefined}
            value={endDate}
            onChange={setEndDate}
          />
        </div>

        <SecureTextArea
          label="Description (Optional)"
          rows={3}
          maxLength={500}
          value={description}
          onValueChange={setDescription}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel={editingCampaign ? "Save Changes" : "Create Campaign"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default CampaignFormModal;
