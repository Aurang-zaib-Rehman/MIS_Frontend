import React, { useMemo, useState } from "react";
import { DocsIcon, DollarLineIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  VOUCHER_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
} from "@/services/admin";
import {
  getStudentFees,
  type StudentFeePaymentItem,
  type StudentFeeVoucherItem,
} from "@/services/student";
import StudentVoucherPrintModal from "@/components/student/fees/StudentVoucherPrintModal";

const StudentFeesPage: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getStudentFees(), []);
  const [selectedVoucher, setSelectedVoucher] = useState<StudentFeeVoucherItem | null>(null);

  const totalBilled = useMemo(() => {
    const active = (data?.vouchers ?? []).filter((v) => v.status !== "Cancelled");
    return active.reduce((sum, v) => sum + v.netPayable, 0);
  }, [data]);

  const voucherColumns: AdminTableColumn<StudentFeeVoucherItem>[] = [
    {
      key: "voucher",
      header: "Voucher & Month",
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-gray-900 dark:text-white/90">
            {row.voucherNo}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatMonthLabel(row.month)}
          </p>
        </div>
      ),
    },
    {
      key: "due",
      header: "Due Date",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {formatDisplayDate(row.dueDate)}
        </span>
      ),
    },
    {
      key: "amounts",
      header: "Net / Paid / Due",
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-gray-900 dark:text-white/90">
            {formatCurrency(row.netPayable)}
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Paid: {formatCurrency(row.paid)} | Due: {formatCurrency(row.outstanding)}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge color={VOUCHER_STATUS_BADGE[row.status]} size="sm">
            {row.status}
          </Badge>
          {row.overdue && (
            <Badge color="error" size="sm">
              Overdue
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "print",
      header: "Voucher",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<DocsIcon className="h-3.5 w-3.5" />}
          onClick={() => setSelectedVoucher(row)}
        >
          Print Voucher
        </Button>
      ),
    },
  ];

  const paymentColumns: AdminTableColumn<StudentFeePaymentItem>[] = [
    {
      key: "receipt",
      header: "Receipt No",
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-gray-900 dark:text-white/90">
            {row.receiptNo}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Voucher {row.voucherNo} ({formatMonthLabel(row.month)})
          </p>
        </div>
      ),
    },
    {
      key: "date",
      header: "Payment Date",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {formatDisplayDate(row.date)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Badge color="light" size="sm">
            {row.method}
          </Badge>
          {row.referenceNo && (
            <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
              {row.referenceNo}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount Paid",
      align: "end",
      render: (row) => (
        <span className="text-sm font-semibold text-success-600 dark:text-success-400">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageMeta
        title="Fee Vouchers & Receipts | Madrassa MIS"
        description="Track monthly tuition fee vouchers, dues, and payment receipts."
      />
      <PageBreadcrumb pageTitle="Fee Vouchers & Receipts" />

      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load fee records" onRetry={reload} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Billed</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white/95">
              {formatCurrency(totalBilled)}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Paid</p>
            <p className="mt-1 text-2xl font-bold text-success-600 dark:text-success-400">
              {formatCurrency(data?.totals.totalPaid)}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-sm text-gray-500 dark:text-gray-400">Outstanding Balance</p>
            <p className="mt-1 text-2xl font-bold text-error-600 dark:text-error-400">
              {formatCurrency(data?.totals.totalOutstanding)}
            </p>
            {data && data.totals.overdueAmount > 0 && (
              <p className="mt-1 text-xs text-error-600 dark:text-error-400">
                Overdue: {formatCurrency(data.totals.overdueAmount)}
              </p>
            )}
          </div>
        </div>

        <ComponentCard title="Monthly Fee Vouchers">
          <AdminDataTable
            columns={voucherColumns}
            rows={data?.vouchers ?? []}
            rowKey={(row) => row.id}
            isLoading={loading}
            loadingText="Loading fee vouchers..."
            emptyIcon={<DollarLineIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No fee vouchers found"
            emptyDescription="Generated monthly fee vouchers will appear here."
          />
        </ComponentCard>

        <ComponentCard title="Payment Receipts">
          <AdminDataTable
            columns={paymentColumns}
            rows={data?.payments ?? []}
            rowKey={(row) => row.id}
            isLoading={loading}
            loadingText="Loading payment receipts..."
            emptyIcon={<DocsIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No payment receipts yet"
            emptyDescription="Completed fee payment receipts will appear here."
          />
        </ComponentCard>
      </div>

      <StudentVoucherPrintModal
        voucher={selectedVoucher}
        payments={data?.payments ?? []}
        onClose={() => setSelectedVoucher(null)}
      />
    </>
  );
};

export default StudentFeesPage;
