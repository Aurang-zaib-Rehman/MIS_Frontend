import React, { useEffect, useState } from "react";
import { UserMoneyIcon } from "@/icons";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Label from "@/components/form/Label";
import {
  AdminDataTable,
  PAYROLL_STATUS_BADGE,
  PrintableReportLayout,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  downloadReportCsv,
  formatCurrency,
  formatMonthLabel,
  getApiErrorMessage,
  getLocalYearMonth,
  getPayrollReport,
  type PayrollReport,
  type PayrollReportRow,
  type PayrollStatus,
} from "@/services/admin";

const PayrollReportTab: React.FC = () => {
  const [month, setMonth] = useState(() => getLocalYearMonth());
  const [report, setReport] = useState<PayrollReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getPayrollReport(month || undefined);
        if (active) setReport(data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load payroll report."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [month]);

  const handleExportCsv = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    try {
      await downloadReportCsv("/api/reports/payroll", { month }, `payroll-${month}.csv`);
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to export payroll CSV."));
    } finally {
      setIsExporting(false);
    }
  };

  const columns: AdminTableColumn<PayrollReportRow>[] = [
    {
      key: "staff",
      header: "Staff",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.fullName}</p>
          <p className="text-xs text-gray-500">{r.designation}</p>
        </div>
      ),
    },
    { key: "basic", header: "Basic", render: (r) => <span className="text-sm">{formatCurrency(r.basicSalary)}</span> },
    { key: "bonus", header: "Bonus", render: (r) => <span className="text-sm">{formatCurrency(r.bonus)}</span> },
    {
      key: "deductions",
      header: "Ded. + Adv.",
      render: (r) => <span className="text-sm">{formatCurrency(r.deductions + r.advanceDeduction)}</span>,
    },
    { key: "net", header: "Net Payable", render: (r) => <span className="text-sm font-semibold">{formatCurrency(r.netPayable)}</span> },
    { key: "paid", header: "Paid", render: (r) => <span className="text-sm text-success-600">{formatCurrency(r.paid)}</span> },
    {
      key: "status",
      header: "Status",
      align: "end",
      render: (r) => (
        <Badge color={PAYROLL_STATUS_BADGE[r.status as PayrollStatus] ?? "light"} size="sm">
          {r.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
        <div className="w-full sm:w-64">
          <Label htmlFor="payroll-report-month">Payroll Month</Label>
          <input
            id="payroll-report-month"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
          />
        </div>
      </div>

      <PrintableReportLayout
        title="Monthly Payroll Report"
        metadata={[
          { label: "Month", value: formatMonthLabel(report?.report.month ?? month) },
          { label: "Active Salaries", value: String(report?.summary.salaries ?? 0) },
          { label: "Net Payable", value: formatCurrency(report?.summary.netPayable ?? 0) },
          { label: "Paid", value: formatCurrency(report?.summary.paid ?? 0) },
          { label: "Remaining", value: formatCurrency(report?.summary.remaining ?? 0) },
        ]}
        onExportCsv={handleExportCsv}
        isExportingCsv={isExporting}
      >
        <AdminDataTable
          columns={columns}
          rows={report?.data ?? []}
          rowKey={(r) => r.payrollId}
          isLoading={isLoading}
          loadingText="Generating payroll report..."
          emptyIcon={<UserMoneyIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No payroll records for this month"
        />
      </PrintableReportLayout>
    </div>
  );
};

export default PayrollReportTab;
