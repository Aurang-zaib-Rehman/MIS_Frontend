import React, { useEffect, useState } from "react";
import { DocsIcon, DollarLineIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  FormDateInput,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  listFeePayments,
  PAYMENT_METHODS,
  type FeePaymentRecord,
  type PaginationMeta,
  type PaymentMethod,
} from "@/services/admin";
import VoucherReceiptModal from "./VoucherReceiptModal";

const FeePaymentsHistoryTab: React.FC = () => {
  const [method, setMethod] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState<FeePaymentRecord[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receiptVoucherId, setReceiptVoucherId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await listFeePayments({
          method: (method as PaymentMethod) || undefined,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          page,
          limit: 20,
        });
        if (!active) return;
        setRows(res.data);
        setTotalAmount(res.totalAmount);
        setPagination(res.pagination);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load payment receipts."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [method, fromDate, toDate, page]);

  const columns: AdminTableColumn<FeePaymentRecord>[] = [
    {
      key: "receipt",
      header: "Receipt",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.receiptNo}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatDisplayDate(row.date)} | {row.voucher.voucherNo}
          </p>
        </div>
      ),
    },
    {
      key: "student",
      header: "Student",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.student.fullName}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.student.admissionNo}</p>
        </div>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (row) => (
        <div>
          <Badge color="light" size="sm">
            {row.method}
          </Badge>
          {row.referenceNo && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{row.referenceNo}</p>
          )}
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="text-sm font-semibold text-success-600 dark:text-success-400">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Receipt",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<DocsIcon className="h-3.5 w-3.5" />}
          onClick={() => setReceiptVoucherId(row.voucher.id)}
        >
          Reprint
        </Button>
      ),
    },
  ];

  return (
    <>
      <ComponentCard title="Fee Payment History">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-3/4">
            <FormSelect
              label="Method"
              value={method}
              onChange={(v) => {
                setMethod(v);
                setPage(1);
              }}
              options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
              emptyOptionLabel="All methods"
            />
            <FormDateInput
              label="From Date"
              value={fromDate}
              onChange={(v) => {
                setFromDate(v);
                setPage(1);
              }}
            />
            <FormDateInput
              label="To Date"
              min={fromDate || undefined}
              value={toDate}
              onChange={(v) => {
                setToDate(v);
                setPage(1);
              }}
            />
          </div>

          <div className="rounded-xl border border-success-200 bg-success-50 px-4 py-2.5 text-sm dark:border-success-500/30 dark:bg-success-500/10">
            <span className="text-xs text-success-700 dark:text-success-300">Total Collected</span>
            <p className="font-semibold text-success-700 dark:text-success-300">
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>

        <AdminDataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          isLoading={isLoading}
          loadingText="Loading payment receipts..."
          emptyIcon={<DollarLineIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No fee payments found"
          emptyDescription="Payments recorded on vouchers will appear here."
          pagination={pagination}
          onPageChange={setPage}
          itemLabel="payments"
        />
      </ComponentCard>

      <VoucherReceiptModal
        key={receiptVoucherId ?? "closed"}
        voucherId={receiptVoucherId}
        onClose={() => setReceiptVoucherId(null)}
      />
    </>
  );
};

export default FeePaymentsHistoryTab;
