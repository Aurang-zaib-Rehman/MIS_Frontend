import { DocsIcon, DollarLineIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { PAYROLL_STATUS_BADGE, type AdminTableColumn } from "@/components/admin/common";
import { formatCurrency, formatMonthLabel, type PayrollRecord } from "@/services/admin";

interface PayrollColumnActions {
  onPay: (payroll: PayrollRecord) => void;
  onAdjust: (payroll: PayrollRecord) => void;
  onCancel: (payroll: PayrollRecord) => void;
  onPrintSlip: (payrollId: number) => void;
}

export function buildPayrollColumns(
  actions: PayrollColumnActions,
): AdminTableColumn<PayrollRecord>[] {
  return [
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
      render: (r) => <span className="text-sm font-medium">{formatCurrency(r.remaining)}</span>,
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
              onClick={() => actions.onPay(r)}
            >
              Pay
            </Button>
          )}
          {r.status === "Generated" && (
            <>
              <Button type="button" variant="outline" size="sm" onClick={() => actions.onAdjust(r)}>
                Adjust
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => actions.onCancel(r)}>
                Cancel
              </Button>
            </>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            startIcon={<DocsIcon className="h-3.5 w-3.5" />}
            onClick={() => actions.onPrintSlip(r.id)}
          >
            Slip
          </Button>
        </div>
      ),
    },
  ];
}
