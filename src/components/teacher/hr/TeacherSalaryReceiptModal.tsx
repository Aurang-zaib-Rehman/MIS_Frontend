import React, { useEffect } from "react";
import { DocsIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { PAYROLL_STATUS_BADGE } from "@/components/admin/common";
import { useAuth } from "@/hooks/useAuth";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
} from "@/services/admin";
import type {
  TeacherSalaryPaymentRow,
  TeacherSalaryRow,
} from "@/services/teacher";

interface TeacherSalaryReceiptModalProps {
  salary: TeacherSalaryRow | null;
  payments: TeacherSalaryPaymentRow[];
  onClose: () => void;
}

const TeacherSalaryReceiptModal: React.FC<TeacherSalaryReceiptModalProps> = ({
  salary,
  payments,
  onClose,
}) => {
  const { currentUser } = useAuth();

  useEffect(() => {
    return () => {
      document.body.classList.remove("print-modal-only");
    };
  }, []);

  if (!salary) return null;

  const relatedPayments = payments.filter((p) => p.payrollId === salary.id);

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
      isOpen={Boolean(salary)}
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
              Staff Salary Slip
            </h3>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {currentUser?.name ?? "Teacher"} | {formatMonthLabel(salary.month)}
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <Button
              type="button"
              size="sm"
              startIcon={<DocsIcon className="h-4 w-4" />}
              onClick={handlePrint}
            >
              Print Slip
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Close
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/50">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Payroll Reference</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
              PR-{salary.id} ({formatMonthLabel(salary.month)})
            </p>
          </div>
          <Badge color={PAYROLL_STATUS_BADGE[salary.status]} size="sm">
            {salary.status}
          </Badge>
        </div>

        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Basic Salary</span>
            <span className="font-medium text-gray-900 dark:text-white/90">
              {formatCurrency(salary.basicSalary)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Bonus</span>
            <span className="font-medium text-success-600 dark:text-success-400">
              + {formatCurrency(salary.bonus)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Deductions</span>
            <span className="font-medium text-error-600 dark:text-error-400">
              - {formatCurrency(salary.deductions)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Advance Deduction</span>
            <span className="font-medium text-error-600 dark:text-error-400">
              - {formatCurrency(salary.advanceDeduction)}
            </span>
          </div>
          <div className="flex justify-between bg-gray-50 px-4 py-3 font-semibold dark:bg-gray-900/50">
            <span className="text-gray-900 dark:text-white">Net Payable</span>
            <span className="text-gray-900 dark:text-white">
              {formatCurrency(salary.netPayable)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Total Paid</span>
            <span className="font-medium text-success-600 dark:text-success-400">
              {formatCurrency(salary.paid)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-gray-600 dark:text-gray-400">Remaining Balance</span>
            <span className="font-medium text-gray-900 dark:text-white/90">
              {formatCurrency(salary.remaining)}
            </span>
          </div>
        </div>

        <div>
          <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Payment Receipts
          </h5>
          {relatedPayments.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              No payments disbursed for this month yet.
            </p>
          ) : (
            <div className="space-y-2">
              {relatedPayments.map((pay) => (
                <div
                  key={pay.paymentRef}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 px-3.5 py-2 text-xs dark:border-gray-800"
                >
                  <div>
                    <p className="font-mono font-semibold text-gray-900 dark:text-white/90">
                      {pay.paymentRef}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400">
                      {formatDisplayDate(pay.date)} | {pay.method}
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
          <div className="border-t border-gray-400 pt-2">Accounts Office</div>
          <div className="border-t border-gray-400 pt-2">Recipient Signature</div>
        </div>
      </div>
    </Modal>
  );
};

export default TeacherSalaryReceiptModal;
