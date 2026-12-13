import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createDonation,
  getApiErrorMessage,
  PAYMENT_METHODS,
  type CampaignRecord,
  type DonationRecord,
  type DonorRecord,
  type PaymentMethod,
} from "@/services/admin";

interface DonationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  donors: DonorRecord[];
  activeCampaigns: CampaignRecord[];
  onSaved: (message: string, donation: DonationRecord) => void;
}

const DonationFormModal: React.FC<DonationFormModalProps> = ({
  isOpen,
  onClose,
  donors,
  activeCampaigns,
  onSaved,
}) => {
  const [donorId, setDonorId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [donationDate, setDonationDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [fundraisingId, setFundraisingId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setDonorId(donors[0] ? String(donors[0].id) : "");
      setAmount("");
      setPaymentMethod("Cash");
      setDonationDate(new Date().toISOString().slice(0, 10));
      setFundraisingId("");
      setPurpose("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, donors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedAmount = Number(amount);
    if (!donorId) {
      setFormError("Please select a donor.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError("Donation amount must be greater than 0.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createDonation({
        donorId: Number(donorId),
        amount: parsedAmount,
        paymentMethod,
        donationDate: donationDate || undefined,
        fundraisingId: fundraisingId ? Number(fundraisingId) : null,
        purpose: purpose.trim() || null,
      });
      onSaved(res.message, res.data);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to record donation."));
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
        Record Donation
      </h4>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Log a general or campaign donation and generate an official receipt.
      </p>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <FormSelect
          label="Donor"
          required
          value={donorId}
          onChange={setDonorId}
          options={donors.map((d) => ({
            value: String(d.id),
            label: `${d.donorName} (${d.donorType})`,
          }))}
          emptyOptionLabel={donors.length ? "Select donor" : "Create a donor first"}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SecureInput
            label="Amount (PKR)"
            preset="decimal"
            required
            value={amount}
            onValueChange={setAmount}
          />
          <FormSelect
            label="Payment Method"
            required
            value={paymentMethod}
            onChange={(v) => setPaymentMethod(v as PaymentMethod)}
            options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormDateInput
            label="Donation Date"
            value={donationDate}
            onChange={setDonationDate}
          />
          <FormSelect
            label="Active Campaign (Optional)"
            value={fundraisingId}
            onChange={setFundraisingId}
            options={activeCampaigns.map((c) => ({
              value: String(c.id),
              label: c.campaignTitle,
            }))}
            emptyOptionLabel="General donation"
          />
        </div>

        <SecureTextArea
          label="Purpose / Note (Optional)"
          rows={2}
          maxLength={200}
          value={purpose}
          onValueChange={setPurpose}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Save Donation"
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default DonationFormModal;
