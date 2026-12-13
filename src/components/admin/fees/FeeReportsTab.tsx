import React, { useEffect, useState } from "react";
import { PieChartIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Label from "@/components/form/Label";
import {
  AdminDataTable,
  ApiErrorAlert,
  FormDateInput,
  FormSelect,
  PrintableReportLayout,
  TabSwitch,
  VOUCHER_STATUS_BADGE,
  type AdminTableColumn,
  type TabOption,
} from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getFeeCollectionReport,
  getFeeDefaultersReport,
  getFeeDuesReport,
  type Darja,
  type FeeCollectionReport,
  type FeeDefaulterRow,
  type FeeDueRow,
} from "@/services/admin";
import FeeCollectionReportView from "./FeeCollectionReportView";

interface FeeReportsTabProps {
  darjas: Darja[];
}

type FeeReportView = "dues" | "defaulters" | "collection";
const REPORT_TABS: TabOption<FeeReportView>[] = [
  { key: "dues", label: "Pending Dues" },
  { key: "defaulters", label: "Defaulters" },
  { key: "collection", label: "Collection Summary" },
];

const FeeReportsTab: React.FC<FeeReportsTabProps> = ({ darjas }) => {
  const [view, setView] = useState<FeeReportView>("dues");
  const [month, setMonth] = useState("");
  const [darjaId, setDarjaId] = useState("");
  const [fromDate, setFromDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [duesRows, setDuesRows] = useState<FeeDueRow[]>([]);
  const [duesTotals, setDuesTotals] = useState({ vouchers: 0, outstanding: 0 });
  const [defaultersRows, setDefaultersRows] = useState<FeeDefaulterRow[]>([]);
  const [defaultersTotals, setDefaultersTotals] = useState({ students: 0, overdueAmount: 0 });
  const [collectionData, setCollectionData] = useState<FeeCollectionReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        if (view === "dues") {
          const res = await getFeeDuesReport({
            month: month || undefined,
            darjaId: darjaId ? Number(darjaId) : undefined,
            limit: 100,
          });
          if (active) {
            setDuesRows(res.data);
            setDuesTotals(res.totals);
          }
        } else if (view === "defaulters") {
          const res = await getFeeDefaultersReport({
            darjaId: darjaId ? Number(darjaId) : undefined,
            limit: 100,
          });
          if (active) {
            setDefaultersRows(res.data);
            setDefaultersTotals(res.totals);
          }
        } else {
          const res = await getFeeCollectionReport({
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
          });
          if (active) setCollectionData(res);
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
  }, [view, month, darjaId, fromDate, toDate, reloadKey]);

  const duesCols: AdminTableColumn<FeeDueRow>[] = [
    {
      key: "voucher",
      header: "Voucher",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.voucherNo}</p>
          <p className="text-xs text-gray-500">{formatMonthLabel(r.month)}</p>
        </div>
      ),
    },
    {
      key: "student",
      header: "Student",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.student.fullName}</p>
          <p className="text-xs text-gray-500">{r.student.admissionNo}</p>
        </div>
      ),
    },
    { key: "dueDate", header: "Due Date", render: (r) => <span className="text-sm">{formatDisplayDate(r.dueDate)}</span> },
    {
      key: "outstanding",
      header: "Outstanding",
      render: (r) => <span className="text-sm font-semibold text-error-600">{formatCurrency(r.outstanding)}</span>,
    },
    {
      key: "status",
      header: "Status",
      align: "end",
      render: (r) => (
        <Badge color={r.overdue ? "error" : VOUCHER_STATUS_BADGE[r.status]} size="sm">
          {r.overdue ? "Overdue" : r.status}
        </Badge>
      ),
    },
  ];

  const defaulterCols: AdminTableColumn<FeeDefaulterRow>[] = [
    {
      key: "student",
      header: "Student",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.student.fullName}</p>
          <p className="text-xs text-gray-500">{r.student.admissionNo} | {r.darja ?? "Unassigned"}</p>
        </div>
      ),
    },
    {
      key: "guardian",
      header: "Guardian",
      render: (r) => (
        <div className="text-sm">
          <p className="text-gray-800 dark:text-white/90">{r.guardian.fullName}</p>
          <p className="text-xs text-gray-500">{r.guardian.contactNumber ?? "-"}</p>
        </div>
      ),
    },
    { key: "vouchers", header: "Overdue", render: (r) => <span className="text-sm">{r.overdueVouchers}</span> },
    { key: "oldest", header: "Oldest Due", render: (r) => <span className="text-sm">{formatDisplayDate(r.oldestDueDate)}</span> },
    {
      key: "amount",
      header: "Overdue Amount",
      align: "end",
      render: (r) => <span className="text-sm font-semibold text-error-600">{formatCurrency(r.overdueAmount)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <ApiErrorAlert error={error} onRetry={() => setReloadKey((k) => k + 1)} />

      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
        <TabSwitch tabs={REPORT_TABS} activeKey={view} onChange={setView} ariaLabel="Fee report views" compact />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {view === "dues" && (
            <div>
              <Label htmlFor="dues-month">Month (Optional)</Label>
              <input
                id="dues-month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              />
            </div>
          )}
          {(view === "dues" || view === "defaulters") && (
            <FormSelect
              label="Darja"
              value={darjaId}
              onChange={setDarjaId}
              options={darjas.map((d) => ({ value: String(d.id), label: d.name }))}
              emptyOptionLabel="All Darjas"
            />
          )}
          {view === "collection" && (
            <>
              <FormDateInput label="From Date" value={fromDate} onChange={setFromDate} />
              <FormDateInput label="To Date" min={fromDate || undefined} value={toDate} onChange={setToDate} />
            </>
          )}
        </div>
      </div>

      {view === "dues" && (
        <PrintableReportLayout
          title="Pending Fee Dues Report"
          metadata={[
            { label: "Unpaid Vouchers", value: String(duesTotals.vouchers) },
            { label: "Total Outstanding", value: formatCurrency(duesTotals.outstanding) },
          ]}
        >
          <AdminDataTable columns={duesCols} rows={duesRows} rowKey={(r) => r.voucherId} isLoading={isLoading} emptyIcon={<PieChartIcon className="h-7 w-7 text-gray-400" />} emptyTitle="No pending dues" />
        </PrintableReportLayout>
      )}

      {view === "defaulters" && (
        <PrintableReportLayout
          title="Fee Defaulters Report"
          metadata={[
            { label: "Defaulter Students", value: String(defaultersTotals.students) },
            { label: "Total Overdue", value: formatCurrency(defaultersTotals.overdueAmount) },
          ]}
        >
          <AdminDataTable columns={defaulterCols} rows={defaultersRows} rowKey={(r) => r.student.id} isLoading={isLoading} emptyIcon={<PieChartIcon className="h-7 w-7 text-gray-400" />} emptyTitle="No overdue defaulters" />
        </PrintableReportLayout>
      )}

      {view === "collection" && (
        <FeeCollectionReportView data={collectionData} fromDate={fromDate} toDate={toDate} isLoading={isLoading} />
      )}
    </div>
  );
};

export default FeeReportsTab;
