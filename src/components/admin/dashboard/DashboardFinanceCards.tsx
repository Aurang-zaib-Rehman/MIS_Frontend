import React from "react";
import { Link } from "react-router";
import ComponentCard from "@/components/common/ComponentCard";
import { formatCurrency, type AdminDashboardData } from "@/services/admin";

interface DashboardFinanceCardsProps {
  data: AdminDashboardData;
}

const DashboardFinanceCards: React.FC<DashboardFinanceCardsProps> = ({ data }) => {
  const feePct = Math.min(100, Math.max(0, data.fees.collectedPercent ?? 0));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <ComponentCard title="Monthly Fee Collection">
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">
              {data.fees.paidVouchers} of {data.fees.vouchers} vouchers paid
            </span>
            <span className="font-semibold text-brand-600 dark:text-brand-400">
              {data.fees.collectedPercent !== null ? `${data.fees.collectedPercent}%` : "0%"}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${feePct}%` }} />
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500">Billed</p>
              <p className="font-semibold">{formatCurrency(data.fees.billed)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Collected</p>
              <p className="font-semibold text-success-600">{formatCurrency(data.fees.collected)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Outstanding</p>
              <p className="font-semibold text-warning-600">{formatCurrency(data.fees.outstanding)}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-error-200 bg-error-50/50 px-3.5 py-2.5 text-xs dark:border-error-500/30 dark:bg-error-500/10">
            <span className="text-error-700 dark:text-error-300">
              Overdue: {data.fees.overdue.vouchers} vouchers ({data.fees.overdue.students} students) |{" "}
              {formatCurrency(data.fees.overdue.amount)}
            </span>
            <Link to="/admin/fees" className="font-semibold text-brand-600 hover:underline">
              Open Fees
            </Link>
          </div>
        </div>
      </ComponentCard>

      <ComponentCard title="Monthly Payroll & Cashflow">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500">Payroll Net ({data.payroll.count})</p>
              <p className="font-semibold">{formatCurrency(data.payroll.netPayable)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Salaries Paid</p>
              <p className="font-semibold text-success-600">{formatCurrency(data.payroll.paid)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Remaining</p>
              <p className="font-semibold text-warning-600">{formatCurrency(data.payroll.remaining)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-sm dark:border-gray-800 dark:bg-gray-900/50">
            <div>
              <p className="text-xs text-gray-500">Month Money In</p>
              <p className="font-semibold text-success-600">
                {formatCurrency(data.money.month.moneyIn)}
              </p>
              <p className="text-xs text-gray-500">
                Fees {formatCurrency(data.money.month.feePayments)} | Donations{" "}
                {formatCurrency(data.money.month.donations)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Month Money Out</p>
              <p className="font-semibold text-error-600">
                {formatCurrency(data.money.month.moneyOut)}
              </p>
              <p className="text-xs text-gray-500">
                Salaries {formatCurrency(data.money.month.salaries)} | Expenses{" "}
                {formatCurrency(data.money.month.expenses)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 text-xs font-semibold">
            <Link to="/admin/payroll" className="text-brand-600 hover:underline">
              Open Payroll
            </Link>
            <Link to="/admin/finance" className="text-brand-600 hover:underline">
              Open Finance
            </Link>
          </div>
        </div>
      </ComponentCard>
    </div>
  );
};

export default DashboardFinanceCards;
