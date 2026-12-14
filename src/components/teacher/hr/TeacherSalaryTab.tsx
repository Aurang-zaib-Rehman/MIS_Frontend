import React, { useState } from "react";
import { DocsIcon, UserMoneyIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  PAYROLL_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
} from "@/services/admin";
import {
  getTeacherSalary,
  type TeacherSalaryPaymentRow,
  type TeacherSalaryRow,
} from "@/services/teacher";
import TeacherSalaryReceiptModal from "./TeacherSalaryReceiptModal";

const TeacherSalaryTab: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getTeacherSalary(), []);
  const [selectedSlip, setSelectedSlip] = useState<TeacherSalaryRow | null>(null);

  const salaryColumns: AdminTableColumn<TeacherSalaryRow>[] = [
    {
      key: "month",
      header: "Pay Month",
      render: (row) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {formatMonthLabel(row.month)}
        </span>
      ),
    },
    {
      key: "basic",
      header: "Basic / Bonus",
      render: (row) => (
        <div className="text-xs">
          <p className="text-gray-800 dark:text-white/90">{formatCurrency(row.basicSalary)}</p>
          {row.bonus > 0 && (
            <p className="text-success-600 dark:text-success-400">
              +{formatCurrency(row.bonus)} bonus
            </p>
          )}
        </div>
      ),
    },
    {
      key: "deductions",
      header: "Deductions",
      render: (row) => (
        <span className="text-xs text-gray-600 dark:text-gray-300">
          {formatCurrency(row.deductions + row.advanceDeduction)}
        </span>
      ),
    },
    {
      key: "net",
      header: "Net / Paid",
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-gray-900 dark:text-white/90">
            {formatCurrency(row.netPayable)}
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Paid: {formatCurrency(row.paid)} | Due: {formatCurrency(row.remaining)}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={PAYROLL_STATUS_BADGE[row.status]} size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      key: "slip",
      header: "Slip",
      align: "end",
      render: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<DocsIcon className="h-3.5 w-3.5" />}
          onClick={() => setSelectedSlip(row)}
        >
          Print Slip
        </Button>
      ),
    },
  ];

  const paymentColumns: AdminTableColumn<TeacherSalaryPaymentRow>[] = [
    {
      key: "ref",
      header: "Receipt Ref",
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-gray-900 dark:text-white/90">
          {row.paymentRef}
        </span>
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
      render: (row) => <Badge color="light" size="sm">{row.method}</Badge>,
    },
    {
      key: "amount",
      header: "Amount",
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
      <div className="space-y-6">
        <ApiErrorAlert error={error} title="Unable to load salary records" onRetry={reload} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Salary Paid</p>
            <p className="mt-1 text-2xl font-bold text-success-600 dark:text-success-400">
              {formatCurrency(data?.totals.totalPaid)}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-sm text-gray-500 dark:text-gray-400">Remaining Balance</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white/95">
              {formatCurrency(data?.totals.remaining)}
            </p>
          </div>
        </div>

        <ComponentCard title="Monthly Payroll History">
          <AdminDataTable
            columns={salaryColumns}
            rows={data?.salaries ?? []}
            rowKey={(row) => row.id}
            isLoading={loading}
            loadingText="Loading payroll records..."
            emptyIcon={<UserMoneyIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No salary records found"
            emptyDescription="Generated monthly payroll slips will appear here."
          />
        </ComponentCard>

        <ComponentCard title="Salary Payment Receipts">
          <AdminDataTable
            columns={paymentColumns}
            rows={data?.payments ?? []}
            rowKey={(row) => `${row.payrollId}-${row.paymentRef}`}
            isLoading={loading}
            loadingText="Loading payment receipts..."
            emptyIcon={<DocsIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No payments recorded"
            emptyDescription="Disbursed salary payment receipts will appear here."
          />
        </ComponentCard>
      </div>

      <TeacherSalaryReceiptModal
        salary={selectedSlip}
        payments={data?.payments ?? []}
        onClose={() => setSelectedSlip(null)}
      />
    </>
  );
};

export default TeacherSalaryTab;
