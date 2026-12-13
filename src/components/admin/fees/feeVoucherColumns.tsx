import { DocsIcon, DollarLineIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { VOUCHER_STATUS_BADGE, type AdminTableColumn } from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  type FeeVoucherRecord,
} from "@/services/admin";

interface FeeVoucherColumnsOptions {
  onPay: (voucher: FeeVoucherRecord) => void;
  onDiscount: (voucher: FeeVoucherRecord) => void;
  onCancel: (voucher: FeeVoucherRecord) => void;
  onPrint: (voucherId: number) => void;
}

export function buildFeeVoucherColumns(
  actions: FeeVoucherColumnsOptions,
): AdminTableColumn<FeeVoucherRecord>[] {
  return [
    {
      key: "voucher",
      header: "Voucher",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.voucherNo}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatMonthLabel(row.month)} | Due {formatDisplayDate(row.dueDate)}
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
      key: "payable",
      header: "Net / Paid",
      render: (row) => (
        <div className="text-sm">
          <p className="font-medium text-gray-800 dark:text-white/90">
            {formatCurrency(row.netPayable)}
          </p>
          <p className="text-xs text-success-600 dark:text-success-400">
            Paid: {formatCurrency(row.paid)}
          </p>
        </div>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-800 dark:text-white/90">
          {formatCurrency(row.outstanding)}
        </span>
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
      key: "actions",
      header: "Actions",
      align: "end",
      render: (row) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {(row.status === "Pending" || row.status === "Partial") && (
            <Button
              type="button"
              size="sm"
              startIcon={<DollarLineIcon className="h-3.5 w-3.5" />}
              onClick={() => actions.onPay(row)}
            >
              Pay
            </Button>
          )}
          {row.status !== "Cancelled" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => actions.onDiscount(row)}
            >
              Discount
            </Button>
          )}
          {row.status === "Pending" && row.paid === 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => actions.onCancel(row)}
            >
              Cancel
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            startIcon={<DocsIcon className="h-3.5 w-3.5" />}
            onClick={() => actions.onPrint(row.id)}
          >
            Print
          </Button>
        </div>
      ),
    },
  ];
}
