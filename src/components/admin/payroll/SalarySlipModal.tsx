import React, { useEffect, useState } from "react";
import { DocsIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { PAYROLL_STATUS_BADGE } from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getApiErrorMessage,
  getPayrollDetail,
  type PayrollDetail,
} from "@/services/admin";

interface SalarySlipModalProps {
  payrollId: number | null;
  onClose: () => void;
}

const SalarySlipModal: React.FC<SalarySlipModalProps> = ({ payrollId, onClose }) => {
  const [detail, setDetail] = useState<PayrollDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      document.body.classList.remove("print-modal-only");
    };
  }, []);

  useEffect(() => {
    if (!payrollId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getPayrollDetail(payrollId);
        if (active) setDetail(data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load salary slip."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [payrollId]);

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
      isOpen={Boolean(payrollId)}
      onClose={handleClose}
      className="max-w-2xl p-6 sm:p-8"
      showCloseButton={false}
    >
      <div className="printable-modal-sheet">
        <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-gray-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Madrasa Uloom-e-Islamia
            </p>
            <h3 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white/95">
              Staff Salary Slip
            </h3>
            {detail && (
              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                Pay Month: {formatMonthLabel(detail.month)}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <Button
              type="button"
              size="sm"
              startIcon={<DocsIcon className="h-4 w-4" />}
              onClick={handlePrint}
              disabled={!detail}
            >
              Print Slip
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Close
            </Button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4">
            <Alert variant="error" title="Error" message={errorMsg} />
          </div>
        )}

        {isLoading ? (
          <div className="py-10 text-center text-sm text-gray-500">Loading salary slip...</div>
        ) : (
          detail && (
            <div className="mt-4 space-y-5">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm sm:grid-cols-3 dark:border-gray-800 dark:bg-gray-900/50">
                <div>
                  <p className="text-xs text-gray-500">Staff Name</p>
                  <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
                    {detail.staff.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Designation</p>
                  <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
                    {detail.staff.designation}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <div className="mt-0.5">
                    <Badge color={PAYROLL_STATUS_BADGE[detail.status]} size="sm">
                      {detail.status}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Basic Salary</span>
                  <span className="font-medium">{formatCurrency(detail.basicSalary)}</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Bonus</span>
                  <span className="font-medium text-success-600 dark:text-success-400">
                    + {formatCurrency(detail.bonus)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Deductions</span>
                  <span className="font-medium text-error-600 dark:text-error-400">
                    - {formatCurrency(detail.deductions)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Advance Deduction</span>
                  <span className="font-medium text-error-600 dark:text-error-400">
                    - {formatCurrency(detail.advanceDeduction)}
                  </span>
                </div>
                <div className="flex justify-between bg-gray-50 px-4 py-2.5 dark:bg-gray-900/50">
                  <span className="font-semibold">Net Payable</span>
                  <span className="font-semibold">{formatCurrency(detail.netPayable)}</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Total Paid</span>
                  <span className="font-semibold text-success-600 dark:text-success-400">
                    {formatCurrency(detail.paid)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Remaining Balance</span>
                  <span className="font-semibold">{formatCurrency(detail.remaining)}</span>
                </div>
              </div>

              {detail.payments.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Salary Disbursements
                  </p>
                  <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
                    {detail.payments.map((p) => (
                      <div key={p.id} className="flex items-center justify-between px-4 py-2.5">
                        <div>
                          <p className="font-medium">{p.paymentRef} ({p.method})</p>
                          <p className="text-xs text-gray-500">{formatDisplayDate(p.date)}</p>
                        </div>
                        <span className="font-semibold text-success-600">
                          {formatCurrency(p.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 hidden grid-cols-2 gap-12 pt-8 text-center text-xs text-gray-600 print:grid">
                <div className="border-t border-gray-400 pt-2">Accounts / Principal</div>
                <div className="border-t border-gray-400 pt-2">Employee Signature</div>
              </div>
            </div>
          )
        )}
      </div>
    </Modal>
  );
};

export default SalarySlipModal;
