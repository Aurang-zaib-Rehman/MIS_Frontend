import React, { useEffect } from "react";
import { DocsIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import {
  formatCurrency,
  formatDisplayDate,
  type DonationRecord,
} from "@/services/admin";

interface DonationReceiptModalProps {
  donation: DonationRecord | null;
  onClose: () => void;
}

const DonationReceiptModal: React.FC<DonationReceiptModalProps> = ({
  donation,
  onClose,
}) => {
  useEffect(() => {
    return () => {
      document.body.classList.remove("print-modal-only");
    };
  }, []);

  if (!donation) return null;

  const handleClose = () => {
    document.body.classList.remove("print-modal-only");
    onClose();
  };

  const handlePrint = () => {
    document.body.classList.add("print-modal-only");
    window.addEventListener(
      "afterprint",
      () => document.body.classList.remove("print-modal-only"),
      { once: true },
    );
    window.print();
  };

  return (
    <Modal
      isOpen={Boolean(donation)}
      onClose={handleClose}
      className="max-w-xl p-6 sm:p-8"
      showCloseButton={false}
    >
      <div className="printable-modal-sheet">
        <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-gray-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Madrasa Uloom-e-Islamia
            </p>
            <h3 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white/95">
              Official Donation Receipt
            </h3>
            <p className="mt-0.5 text-sm text-gray-500">
              Receipt No: {donation.receiptNo}
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <Button
              type="button"
              size="sm"
              startIcon={<DocsIcon className="h-4 w-4" />}
              onClick={handlePrint}
            >
              Print Receipt
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Close
            </Button>
          </div>
        </div>

        <div className="mt-5 divide-y divide-gray-200 rounded-xl border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
          <div className="flex justify-between px-4 py-3">
            <span className="text-gray-500">Donor Name</span>
            <span className="font-semibold text-gray-900 dark:text-white/90">
              {donation.donor.name} ({donation.donor.type})
            </span>
          </div>
          <div className="flex justify-between px-4 py-3">
            <span className="text-gray-500">Date Received</span>
            <span className="font-medium">{formatDisplayDate(donation.date)}</span>
          </div>
          <div className="flex justify-between px-4 py-3">
            <span className="text-gray-500">Payment Method</span>
            <span className="font-medium">{donation.method}</span>
          </div>
          <div className="flex justify-between px-4 py-3">
            <span className="text-gray-500">Campaign</span>
            <span className="font-medium">
              {donation.campaign?.title ?? "General Fund"}
            </span>
          </div>
          {donation.purpose && (
            <div className="flex justify-between gap-4 px-4 py-3">
              <span className="text-gray-500">Purpose</span>
              <span className="text-end font-medium">{donation.purpose}</span>
            </div>
          )}
          <div className="flex justify-between bg-gray-50 px-4 py-3.5 dark:bg-gray-900/50">
            <span className="font-semibold">Amount Received</span>
            <span className="text-base font-semibold text-success-600 dark:text-success-400">
              {formatCurrency(donation.amount)}
            </span>
          </div>
        </div>

        <div className="mt-8 hidden grid-cols-2 gap-12 pt-8 text-center text-xs text-gray-600 print:grid">
          <div className="border-t border-gray-400 pt-2">
            Received By ({donation.receivedBy ?? "Accounts"})
          </div>
          <div className="border-t border-gray-400 pt-2">Authorized Stamp</div>
        </div>
      </div>
    </Modal>
  );
};

export default DonationReceiptModal;
