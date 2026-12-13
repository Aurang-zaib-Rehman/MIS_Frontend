import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, FormSelect, ModalFooter } from "@/components/admin/common";
import {
  createExpense,
  EXPENSE_FUNDING_SOURCES,
  formatCurrency,
  getApiErrorMessage,
  type CampaignRecord,
  type DonationRecord,
  type ExpenseCategoryRecord,
  type ExpenseFundingSource,
} from "@/services/admin";

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: ExpenseCategoryRecord[];
  donations: DonationRecord[];
  campaigns: CampaignRecord[];
  onSaved: (message: string) => void;
}

const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({
  isOpen,
  onClose,
  categories,
  donations,
  campaigns,
  onSaved,
}) => {
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [fundedBy, setFundedBy] = useState<ExpenseFundingSource>("Fee Collection");
  const [donationId, setDonationId] = useState("");
  const [fundraisingId, setFundraisingId] = useState("");
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [details, setDetails] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      setCategoryId(categories[0] ? String(categories[0].id) : "");
      setAmount("");
      setFundedBy("Fee Collection");
      setDonationId("");
      setFundraisingId("");
      setExpenseDate(new Date().toISOString().slice(0, 10));
      setDetails("");
      setFormError(null);
    };
    void init();
    return () => {
      active = false;
    };
  }, [isOpen, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedAmount = Number(amount);
    if (!categoryId) {
      setFormError("Please select an expense category.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError("Expense amount must be greater than 0.");
      return;
    }
    if (fundedBy === "Donation" && !donationId) {
      setFormError("Please select the source donation.");
      return;
    }
    if (fundedBy === "Fundraising" && !fundraisingId) {
      setFormError("Please select the source campaign.");
      return;
    }
    if (details.trim().length < 3) {
      setFormError("Details must be at least 3 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createExpense({
        categoryId: Number(categoryId),
        amount: parsedAmount,
        fundedBy,
        details: details.trim(),
        expenseDate: expenseDate || undefined,
        ...(fundedBy === "Donation" ? { donationId: Number(donationId) } : {}),
        ...(fundedBy === "Fundraising" ? { fundraisingId: Number(fundraisingId) } : {}),
      });
      onSaved(res.message);
      onClose();
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to record expense."));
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
        Record Expense
      </h4>

      {formError && (
        <div className="mt-4">
          <Alert variant="error" title="Error" message={formError} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelect
            label="Category"
            required
            value={categoryId}
            onChange={setCategoryId}
            options={categories.map((c) => ({ value: String(c.id), label: c.categoryName }))}
            emptyOptionLabel={categories.length ? "Select category" : "Create category first"}
          />
          <SecureInput
            label="Amount (PKR)"
            preset="decimal"
            required
            value={amount}
            onValueChange={setAmount}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelect
            label="Funded By"
            required
            value={fundedBy}
            onChange={(v) => {
              setFundedBy(v as ExpenseFundingSource);
              setDonationId("");
              setFundraisingId("");
            }}
            options={EXPENSE_FUNDING_SOURCES.map((s) => ({ value: s, label: s }))}
          />
          <FormDateInput
            label="Expense Date"
            value={expenseDate}
            onChange={setExpenseDate}
          />
        </div>

        {fundedBy === "Donation" && (
          <FormSelect
            label="Source Donation"
            required
            value={donationId}
            onChange={setDonationId}
            options={donations.map((d) => ({
              value: String(d.id),
              label: `${d.receiptNo} | ${d.donor.name} (${formatCurrency(d.amount)})`,
            }))}
            emptyOptionLabel="Select donation"
          />
        )}

        {fundedBy === "Fundraising" && (
          <FormSelect
            label="Source Campaign"
            required
            value={fundraisingId}
            onChange={setFundraisingId}
            options={campaigns.map((c) => ({
              value: String(c.id),
              label: `${c.campaignTitle} (Balance: ${formatCurrency(c.balance)})`,
            }))}
            emptyOptionLabel="Select campaign"
          />
        )}

        <SecureTextArea
          label="Expense Details"
          required
          rows={3}
          maxLength={500}
          value={details}
          onValueChange={setDetails}
          placeholder="Describe the expense purpose and bill details"
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Save Expense"
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default ExpenseFormModal;
