import React from "react";
import { AdminDataTable, PrintableReportLayout } from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  type FinanceSummaryReport,
  type MonthlyFinanceReport,
} from "@/services/admin";

interface FinanceSummaryViewProps {
  summary: FinanceSummaryReport | null;
  monthly: MonthlyFinanceReport | null;
  fromDate: string;
  toDate: string;
  year: string;
  isLoading: boolean;
}

const FinanceSummaryView: React.FC<FinanceSummaryViewProps> = ({
  summary,
  monthly,
  fromDate,
  toDate,
  year,
  isLoading,
}) => (
  <PrintableReportLayout
    title="Financial Summary & Monthly Cashflow"
    metadata={[
      { label: "Period", value: `${formatDisplayDate(fromDate)} to ${formatDisplayDate(toDate)}` },
      { label: "Total Income", value: formatCurrency(summary?.income.total ?? 0) },
      { label: "Total Outgoing", value: formatCurrency(summary?.outgoing.total ?? 0) },
      { label: "Net Cashflow", value: formatCurrency(summary?.net ?? 0) },
    ]}
  >
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
          <p className="text-xs text-gray-500">Fee Collections</p>
          <p className="mt-1 text-base font-semibold text-success-600">
            {formatCurrency(summary?.income.feeCollection ?? 0)}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
          <p className="text-xs text-gray-500">Donations</p>
          <p className="mt-1 text-base font-semibold text-success-600">
            {formatCurrency(summary?.income.donations ?? 0)}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
          <p className="text-xs text-gray-500">Staff Salaries</p>
          <p className="mt-1 text-base font-semibold text-error-600">
            {formatCurrency(summary?.outgoing.salaries ?? 0)}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
          <p className="text-xs text-gray-500">Other Expenses</p>
          <p className="mt-1 text-base font-semibold text-error-600">
            {formatCurrency(summary?.outgoing.expenses ?? 0)}
          </p>
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-gray-800 dark:text-white/90">
          12-Month Cashflow ({monthly?.year ?? year})
        </h4>
        <AdminDataTable
          columns={[
            {
              key: "month",
              header: "Month",
              render: (r) => <span className="text-sm font-medium">{formatMonthLabel(r.month)}</span>,
            },
            {
              key: "in",
              header: "Money In",
              render: (r) => <span className="text-sm text-success-600">{formatCurrency(r.moneyIn)}</span>,
            },
            {
              key: "out",
              header: "Money Out",
              render: (r) => <span className="text-sm text-error-600">{formatCurrency(r.moneyOut)}</span>,
            },
            {
              key: "net",
              header: "Net",
              align: "end",
              render: (r) => <span className="text-sm font-semibold">{formatCurrency(r.net)}</span>,
            },
          ]}
          rows={monthly?.data ?? []}
          rowKey={(r) => r.month}
          isLoading={isLoading}
          emptyTitle="No monthly ledger data"
        />
      </div>
    </div>
  </PrintableReportLayout>
);

export default FinanceSummaryView;
