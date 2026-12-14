import React, { useEffect, useState } from "react";
import { DocsIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { VOUCHER_STATUS_BADGE } from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getApiErrorMessage,
  getFeeVoucher,
  type FeeVoucherDetail,
} from "@/services/admin";

interface VoucherReceiptModalProps {
  voucherId: number | null;
  onClose: () => void;
}

const VoucherReceiptModal: React.FC<VoucherReceiptModalProps> = ({
  voucherId,
  onClose,
}) => {
  const [detail, setDetail] = useState<FeeVoucherDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      document.body.classList.remove("print-modal-only");
    };
  }, []);

  useEffect(() => {
    if (!voucherId) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getFeeVoucher(voucherId);
        if (active) setDetail(data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load voucher details."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [voucherId]);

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
      isOpen={Boolean(voucherId)}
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
              Fee Voucher & Receipt
            </h3>
            {detail && (
              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                Voucher No: {detail.voucherNo} | Billing Month: {formatMonthLabel(detail.month)}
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
              Print Voucher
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
          <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading voucher details...
          </div>
        ) : (
          detail && (
            <div className="mt-4 space-y-5">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm sm:grid-cols-4 dark:border-gray-800 dark:bg-gray-900/50">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Student</p>
                  <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
                    {detail.student.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Admission No</p>
                  <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
                    {detail.student.admissionNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Due Date</p>
                  <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
                    {formatDisplayDate(detail.dueDate)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                  <div className="mt-0.5">
                    <Badge color={VOUCHER_STATUS_BADGE[detail.status]} size="sm">
                      {detail.status}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Monthly Tuition Fee</span>
                  <span className="font-medium text-gray-900 dark:text-white/90">
                    {formatCurrency(detail.monthlyFee)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Discount / Concession</span>
                  <span className="font-medium text-gray-900 dark:text-white/90">
                    {formatCurrency(detail.discount)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="font-semibold text-gray-800 dark:text-white/90">Net Payable</span>
                  <span className="font-semibold text-gray-900 dark:text-white/90">
                    {formatCurrency(detail.netPayable)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-gray-600 dark:text-gray-400">Amount Paid</span>
                  <span className="font-medium text-success-600 dark:text-success-400">
                    {formatCurrency(detail.paid)}
                  </span>
                </div>
                <div className="flex justify-between bg-gray-50 px-4 py-2.5 dark:bg-gray-900/50">
                  <span className="font-semibold text-gray-800 dark:text-white/90">
                    Remaining Balance
                  </span>
                  <span className="font-semibold text-error-600 dark:text-error-400">
                    {formatCurrency(detail.outstanding)}
                  </span>
                </div>
              </div>

              {detail.payments.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Recorded Payments
                  </p>
                  <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
                    {detail.payments.map((p) => (
                      <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                        <div>
                          <p className="font-medium text-gray-800 dark:text-white/90">
                            {p.receiptNo} ({p.method})
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDisplayDate(p.date)}
                            {p.referenceNo ? ` | Ref: ${p.referenceNo}` : ""}
                          </p>
                        </div>
                        <span className="font-semibold text-success-600 dark:text-success-400">
                          {formatCurrency(p.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 hidden grid-cols-2 gap-12 pt-8 text-center text-xs text-gray-600 print:grid">
                <div className="border-t border-gray-400 pt-2">Accounts Office</div>
                <div className="border-t border-gray-400 pt-2">Student / Guardian Signature</div>
              </div>
            </div>
          )
        )}
      </div>
    </Modal>
  );
};

export default VoucherReceiptModal;
