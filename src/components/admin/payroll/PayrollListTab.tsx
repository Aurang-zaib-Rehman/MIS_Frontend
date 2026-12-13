import React, { useEffect, useState } from "react";
import { DocsIcon, DollarLineIcon, PlusIcon, UserMoneyIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Label from "@/components/form/Label";
import {
  AdminDataTable,
  FormSelect,
  PAYROLL_STATUS_BADGE,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  formatCurrency,
  formatMonthLabel,
  getApiErrorMessage,
  listPayroll,
  PAYROLL_STATUSES,
  type PaginationMeta,
  type PayrollRecord,
  type PayrollStatus,
  type StaffMember,
} from "@/services/admin";
import GeneratePayrollModal from "./GeneratePayrollModal";
import AdjustPayrollModal from "./AdjustPayrollModal";
import PaySalaryModal from "./PaySalaryModal";
import SalarySlipModal from "./SalarySlipModal";

interface PayrollListTabProps {
  staffList: StaffMember[];
}

const PayrollListTab: React.FC<PayrollListTabProps> = ({ staffList }) => {
  const [defaultMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [month, setMonth] = useState(defaultMonth);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState<PayrollRecord[]>([]);
  const [totals, setTotals] = useState({ netPayable: 0, paid: 0, remaining: 0 });
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isGenOpen, setIsGenOpen] = useState(false);
  const [adjustModal, setAdjustModal] = useState<{
    mode: "adjust" | "cancel";
    payroll: PayrollRecord;
  } | null>(null);
  const [payingPayroll, setPayingPayroll] = useState<PayrollRecord | null>(null);
  const [slipPayrollId, setSlipPayrollId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await listPayroll({
          month: month || undefined,
          status: (status as PayrollStatus) || undefined,
          page,
          limit: 20,
        });
        if (!active) return;
        setRows(res.data);
        setTotals(res.totals);
        setPagination(res.pagination);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load payroll."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [month, status, page, reloadKey]);

  const columns: AdminTableColumn<PayrollRecord>[] = [
    {
      key: "staff",
      header: "Staff",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {r.staff.fullName}
          </p>
          <p className="text-xs text-gray-500">
            {r.staff.designation} | {formatMonthLabel(r.month)}
          </p>
        </div>
      ),
    },
    {
      key: "basic",
      header: "Basic / Adj.",
      render: (r) => (
        <div className="text-sm">
          <p>{formatCurrency(r.basicSalary)}</p>
          <p className="text-xs text-gray-500">
            +{formatCurrency(r.bonus)} / -{formatCurrency(r.deductions + r.advanceDeduction)}
          </p>
        </div>
      ),
    },
    {
      key: "net",
      header: "Net / Paid",
      render: (r) => (
        <div className="text-sm">
          <p className="font-semibold text-gray-800 dark:text-white/90">
            {formatCurrency(r.netPayable)}
          </p>
          <p className="text-xs text-success-600 dark:text-success-400">
            Paid: {formatCurrency(r.paid)}
          </p>
        </div>
      ),
    },
    {
      key: "remaining",
      header: "Remaining",
      render: (r) => (
        <span className="text-sm font-medium">{formatCurrency(r.remaining)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge color={PAYROLL_STATUS_BADGE[r.status]} size="sm">
          {r.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (r) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {(r.status === "Generated" || r.status === "Partially Paid") && (
            <Button
              type="button"
              size="sm"
              startIcon={<DollarLineIcon className="h-3.5 w-3.5" />}
              onClick={() => setPayingPayroll(r)}
            >
              Pay
            </Button>
          )}
          {r.status === "Generated" && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAdjustModal({ mode: "adjust", payroll: r })}
              >
                Adjust
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAdjustModal({ mode: "cancel", payroll: r })}
              >
                Cancel
              </Button>
            </>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            startIcon={<DocsIcon className="h-3.5 w-3.5" />}
            onClick={() => setSlipPayrollId(r.id)}
          >
            Slip
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <ComponentCard title="Staff Salary Payroll">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}
        {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-1/2">
            <div>
              <Label htmlFor="payroll-month-filter">Month</Label>
              <input
                id="payroll-month-filter"
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              />
            </div>

            <FormSelect
              label="Status"
              value={status}
              onChange={(v) => {
                setStatus(v);
                setPage(1);
              }}
              options={PAYROLL_STATUSES.map((s) => ({ value: s, label: s }))}
              emptyOptionLabel="All statuses"
            />
          </div>

          <Button
            type="button"
            size="sm"
            startIcon={<PlusIcon className="h-4 w-4" />}
            onClick={() => setIsGenOpen(true)}
          >
            Generate Payroll
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500">Total Net Payable</p>
            <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white/90">
              {formatCurrency(totals.netPayable)}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500">Total Paid</p>
            <p className="mt-1 text-lg font-semibold text-success-600 dark:text-success-400">
              {formatCurrency(totals.paid)}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500">Remaining</p>
            <p className="mt-1 text-lg font-semibold text-warning-600 dark:text-warning-400">
              {formatCurrency(totals.remaining)}
            </p>
          </div>
        </div>

        <AdminDataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          isLoading={isLoading}
          loadingText="Loading payroll records..."
          emptyIcon={<UserMoneyIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No payroll entries found"
          emptyDescription="Generate payroll for this month to begin salary payments."
          pagination={pagination}
          onPageChange={setPage}
          itemLabel="payroll entries"
        />
      </ComponentCard>

      <GeneratePayrollModal
        isOpen={isGenOpen}
        onClose={() => setIsGenOpen(false)}
        staffList={staffList}
        defaultMonth={month || defaultMonth}
        onGenerated={(msg) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
        }}
      />

      <AdjustPayrollModal
        mode={adjustModal?.mode ?? null}
        payroll={adjustModal?.payroll ?? null}
        onClose={() => setAdjustModal(null)}
        onUpdated={(msg) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
        }}
      />

      <PaySalaryModal
        payroll={payingPayroll}
        onClose={() => setPayingPayroll(null)}
        onPaid={(msg, id) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
          setSlipPayrollId(id);
        }}
      />

      <SalarySlipModal
        payrollId={slipPayrollId}
        onClose={() => setSlipPayrollId(null)}
      />
    </>
  );
};

export default PayrollListTab;
