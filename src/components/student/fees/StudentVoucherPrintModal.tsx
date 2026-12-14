import React, { useEffect } from "react";
import { DocsIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { VOUCHER_STATUS_BADGE } from "@/components/admin/common";
import { useAuth } from "@/hooks/useAuth";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
} from "@/services/admin";
import type {
  StudentFeePaymentItem,
  StudentFeeVoucherItem,
} from "@/services/student";

interface StudentVoucherPrintModalProps {
  voucher: StudentFeeVoucherItem | null;
  payments: StudentFeePaymentItem[];
  onClose: () => void;
}

const StudentVoucherPrintModal: React.FC<StudentVoucherPrintModalProps> = ({
  voucher,
  payments,
  onClose,
}) => {
  const { currentUser } = useAuth();

  useEffect(() => {
    return () => {
      document.body.classList.remove("print-modal-only");
    };
  }, []);

  if (!voucher) return null;

  const relatedPayments = payments.filter((p) => p.voucherNo === voucher.voucherNo);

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
      isOpen={Boolean(voucher)}
      onClose={handleClose}
      className="max-w-2xl p-6 sm:p-8"
      showCloseButton={false}
    >
      <div className="printable-modal-sheet space-y-5">
        <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-gray-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Madrasa Uloom-e-Islamia
            </p>
            <h3 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white/95">
              Fee Voucher & Receipt
            </h3>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {currentUser?.name ?? "Student"} | {formatMonthLabel(voucher.month)}
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <Button
              type="button"
              size="sm"
              startIcon={<DocsIcon className="h-4 w-4" />}
              onClick={handlePrint}
            >
              Print Voucher
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Close
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/50">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Voucher No</p>
            <p className="font-mono text-sm font-semibold text-gray-900 dark:text-white/90">
              {voucher.voucherNo}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Due Date</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white/90">
              {formatDisplayDate(voucher.dueDate)}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge color={VOUCHER_STATUS_BADGE[voucher.status]} size="sm">
              {voucher.status}
            </Badge>
            {voucher.overdue && (
              <Badge color="error" size="sm">
                Overdue
              </Badge>
            )}
          </div>
        </div>

        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Monthly Tuition Fee</span>
            <span className="font-medium text-gray-900 dark:text-white/90">
              {formatCurrency(voucher.monthlyFee)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Discount / Concession</span>
            <span className="font-medium text-success-600 dark:text-success-400">
              - {formatCurrency(voucher.discount)}
            </span>
          </div>
          <div className="flex justify-between bg-gray-50 px-4 py-3 font-semibold dark:bg-gray-900/50">
            <span className="text-gray-900 dark:text-white">Net Payable</span>
            <span className="text-gray-900 dark:text-white">
              {formatCurrency(voucher.netPayable)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Amount Paid</span>
            <span className="font-medium text-success-600 dark:text-success-400">
              {formatCurrency(voucher.paid)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Outstanding Balance</span>
            <span className="font-semibold text-gray-900 dark:text-white/95">
              {formatCurrency(voucher.outstanding)}
            </span>
          </div>
        </div>

        <div>
          <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Recorded Payments
          </h5>
          {relatedPayments.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              No payments recorded against this voucher yet.
            </p>
          ) : (
            <div className="space-y-2">
              {relatedPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 px-3.5 py-2 text-xs dark:border-gray-800"
                >
                  <div>
                    <p className="font-mono font-semibold text-gray-900 dark:text-white/90">
                      {pay.receiptNo}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400">
                      {formatDisplayDate(pay.date)} | {pay.method}
                      {pay.referenceNo ? ` | Ref: ${pay.referenceNo}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold text-success-600 dark:text-success-400">
                    {formatCurrency(pay.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 hidden grid-cols-2 gap-12 pt-8 text-center text-xs text-gray-600 print:grid">
          <div className="border-t border-gray-400 pt-2">Fee Office / Cashier</div>
          <div className="border-t border-gray-400 pt-2">Student / Guardian Signature</div>
        </div>
      </div>
    </Modal>
  );
};

export default StudentVoucherPrintModal;
