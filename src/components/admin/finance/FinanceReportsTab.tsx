import React, { useEffect, useState } from "react";
import {
  AdminDataTable,
  ApiErrorAlert,
  FormDateInput,
  FormSelect,
  PrintableReportLayout,
  TabSwitch,
  type TabOption,
} from "@/components/admin/common";
import {
  downloadReportCsv,
  formatCurrency,
  formatDisplayDate,
  getDonationsReport,
  getExpensesReport,
  getFinanceSummary,
  getMonthlyFinanceReport,
  type DonationsReport,
  type ExpensesReport,
  type FinanceSummaryReport,
  type MonthlyFinanceReport,
} from "@/services/admin";
import FinanceSummaryView from "./FinanceSummaryView";

type FinReportView = "summary" | "donations" | "expenses";
const TABS: TabOption<FinReportView>[] = [
  { key: "summary", label: "Income vs Outgoing & Monthly" },
  { key: "donations", label: "Donations Report" },
  { key: "expenses", label: "Expenses Report" },
];

const FinanceReportsTab: React.FC = () => {
  const [view, setView] = useState<FinReportView>("summary");
  const [fromDate, setFromDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [year, setYear] = useState(() => String(new Date().getFullYear()));
  const [reloadKey, setReloadKey] = useState(0);

  const [summary, setSummary] = useState<FinanceSummaryReport | null>(null);
  const [monthly, setMonthly] = useState<MonthlyFinanceReport | null>(null);
  const [donationsReport, setDonationsReport] = useState<DonationsReport | null>(null);
  const [expensesReport, setExpensesReport] = useState<ExpensesReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        if (view === "summary") {
          const [sumRes, monRes] = await Promise.all([
            getFinanceSummary({ fromDate, toDate }),
            getMonthlyFinanceReport(Number(year)),
          ]);
          if (active) {
            setSummary(sumRes);
            setMonthly(monRes);
          }
        } else if (view === "donations") {
          const res = await getDonationsReport({ fromDate, toDate });
          if (active) setDonationsReport(res);
        } else {
          const res = await getExpensesReport({ fromDate, toDate });
          if (active) setExpensesReport(res);
        }
      } catch (err: unknown) {
        if (active) setError(err);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [view, fromDate, toDate, year, reloadKey]);

  const handleExportCsv = async () => {
    setIsExporting(true);
    setError(null);
    try {
      if (view === "donations") {
        await downloadReportCsv("/api/reports/donations", { fromDate, toDate }, `donations-${fromDate}-to-${toDate}.csv`);
      } else if (view === "expenses") {
        await downloadReportCsv("/api/reports/expenses", { fromDate, toDate }, `expenses-${fromDate}-to-${toDate}.csv`);
      }
    } catch (err: unknown) {
      setError(err);
    } finally {
      setIsExporting(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const yearOptions = [currentYear - 1, currentYear, currentYear + 1].map((y) => ({
    value: String(y),
    label: String(y),
  }));

  return (
    <div className="space-y-5">
      <ApiErrorAlert error={error} onRetry={() => setReloadKey((k) => k + 1)} />

      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
        <TabSwitch tabs={TABS} activeKey={view} onChange={setView} ariaLabel="Financial report sections" compact />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormDateInput label="From Date" value={fromDate} onChange={setFromDate} />
          <FormDateInput label="To Date" min={fromDate || undefined} value={toDate} onChange={setToDate} />
          {view === "summary" && (
            <FormSelect label="Monthly Breakdown Year" value={year} onChange={setYear} options={yearOptions} />
          )}
        </div>
      </div>

      {view === "summary" && (
        <FinanceSummaryView summary={summary} monthly={monthly} fromDate={fromDate} toDate={toDate} year={year} isLoading={isLoading} />
      )}

      {view === "donations" && (
        <PrintableReportLayout
          title="Donations Report"
          metadata={[
            { label: "Period", value: `${formatDisplayDate(fromDate)} to ${formatDisplayDate(toDate)}` },
            { label: "Donations", value: String(donationsReport?.summary.donations ?? 0) },
            { label: "Total Amount", value: formatCurrency(donationsReport?.summary.totalAmount ?? 0) },
          ]}
          onExportCsv={handleExportCsv}
          isExportingCsv={isExporting}
        >
          <AdminDataTable
            columns={[
              { key: "date", header: "Date", render: (r) => <span className="text-sm">{formatDisplayDate(r.date)}</span> },
              { key: "receipt", header: "Receipt", render: (r) => <span className="text-sm font-medium">{r.receiptNo}</span> },
              { key: "donor", header: "Donor", render: (r) => <span className="text-sm">{r.donor}</span> },
              { key: "campaign", header: "Campaign", render: (r) => <span className="text-sm">{r.campaign}</span> },
              { key: "method", header: "Method", render: (r) => <span className="text-sm">{r.method}</span> },
              { key: "amount", header: "Amount", align: "end", render: (r) => <span className="text-sm font-semibold text-success-600">{formatCurrency(r.amount)}</span> },
            ]}
            rows={donationsReport?.data ?? []}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyTitle="No donations in selected period"
          />
        </PrintableReportLayout>
      )}

      {view === "expenses" && (
        <PrintableReportLayout
          title="Expenses Report"
          metadata={[
            { label: "Period", value: `${formatDisplayDate(fromDate)} to ${formatDisplayDate(toDate)}` },
            { label: "Expenses", value: String(expensesReport?.summary.expenses ?? 0) },
            { label: "Total Spent", value: formatCurrency(expensesReport?.summary.totalAmount ?? 0) },
          ]}
          onExportCsv={handleExportCsv}
          isExportingCsv={isExporting}
        >
          <AdminDataTable
            columns={[
              { key: "date", header: "Date", render: (r) => <span className="text-sm">{formatDisplayDate(r.date)}</span> },
              { key: "category", header: "Category", render: (r) => <span className="text-sm font-medium">{r.category}</span> },
              { key: "details", header: "Details", render: (r) => <span className="text-sm">{r.details}</span> },
              { key: "fundedBy", header: "Funded By", render: (r) => <span className="text-sm">{r.fundedBy}</span> },
              { key: "amount", header: "Amount", align: "end", render: (r) => <span className="text-sm font-semibold text-error-600">{formatCurrency(r.amount)}</span> },
            ]}
            rows={expensesReport?.data ?? []}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyTitle="No expenses in selected period"
          />
        </PrintableReportLayout>
      )}
    </div>
  );
};

export default FinanceReportsTab;
