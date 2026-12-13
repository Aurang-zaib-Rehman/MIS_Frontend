import React, { useEffect, useState } from "react";
import { DollarLineIcon, PlusIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  FormDateInput,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  EXPENSE_FUNDING_SOURCES,
  formatCurrency,
  formatDisplayDate,
  listDonations,
  listExpenses,
  type CampaignRecord,
  type DonationRecord,
  type ExpenseCategoryRecord,
  type ExpenseFundingSource,
  type ExpenseRecord,
  type PaginationMeta,
} from "@/services/admin";
import ExpenseCategoriesCard from "./ExpenseCategoriesCard";
import ExpenseCategoryModal from "./ExpenseCategoryModal";
import ExpenseFormModal from "./ExpenseFormModal";

interface ExpensesTabProps {
  categories: ExpenseCategoryRecord[];
  campaigns: CampaignRecord[];
  onRefreshCategories: () => void;
}

const ExpensesTab: React.FC<ExpensesTabProps> = ({
  categories,
  campaigns,
  onRefreshCategories,
}) => {
  const [categoryId, setCategoryId] = useState("");
  const [fundedBy, setFundedBy] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState<ExpenseRecord[]>([]);
  const [donationsList, setDonationsList] = useState<DonationRecord[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ExpenseCategoryRecord | null>(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await listExpenses({
          categoryId: categoryId ? Number(categoryId) : undefined,
          fundedBy: (fundedBy as ExpenseFundingSource) || undefined,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          page,
          limit: 20,
        });
        if (!active) return;
        setRows(res.data);
        setTotalAmount(res.totalAmount);
        setPagination(res.pagination);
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
  }, [categoryId, fundedBy, fromDate, toDate, page, reloadKey]);

  const handleOpenExpenseModal = async () => {
    setIsExpenseModalOpen(true);
    try {
      const res = await listDonations({ limit: 100 });
      setDonationsList(res.data);
    } catch {
      // Optional source list
    }
  };

  const columns: AdminTableColumn<ExpenseRecord>[] = [
    { key: "date", header: "Date", render: (r) => <span className="text-sm">{formatDisplayDate(r.date)}</span> },
    {
      key: "category",
      header: "Category & Details",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.category.name}</p>
          <p className="text-xs text-gray-500">{r.details}</p>
        </div>
      ),
    },
    {
      key: "fundedBy",
      header: "Funding Source",
      render: (r) => (
        <div>
          <Badge color="light" size="sm">
            {r.fundedBy}
          </Badge>
          {r.donation && <p className="mt-1 text-xs text-gray-500">{r.donation.receiptNo}</p>}
          {r.campaign && <p className="mt-1 text-xs text-gray-500">{r.campaign.title}</p>}
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "end",
      render: (r) => (
        <span className="text-sm font-semibold text-error-600 dark:text-error-400">
          {formatCurrency(r.amount)}
        </span>
      ),
    },
  ];

  return (
    <>
      <div className="space-y-5">
        <ExpenseCategoriesCard
          categories={categories}
          onAdd={() => {
            setEditingCategory(null);
            setIsCategoryModalOpen(true);
          }}
          onEdit={(cat) => {
            setEditingCategory(cat);
            setIsCategoryModalOpen(true);
          }}
        />

        <ComponentCard title="Institutional Expenses">
          <ApiErrorAlert error={error} onRetry={() => setReloadKey((k) => k + 1)} />
          {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:flex-1">
              <FormSelect
                label="Category"
                value={categoryId}
                onChange={(v) => {
                  setCategoryId(v);
                  setPage(1);
                }}
                options={categories.map((c) => ({ value: String(c.id), label: c.categoryName }))}
                emptyOptionLabel="All categories"
              />
              <FormSelect
                label="Funded By"
                value={fundedBy}
                onChange={(v) => {
                  setFundedBy(v);
                  setPage(1);
                }}
                options={EXPENSE_FUNDING_SOURCES.map((s) => ({ value: s, label: s }))}
                emptyOptionLabel="All sources"
              />
              <FormDateInput
                label="From Date"
                value={fromDate}
                onChange={(v) => {
                  setFromDate(v);
                  setPage(1);
                }}
              />
              <FormDateInput
                label="To Date"
                min={fromDate || undefined}
                value={toDate}
                onChange={(v) => {
                  setToDate(v);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-error-200 bg-error-50 px-3 py-2 text-xs font-semibold text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-300">
                Total: {formatCurrency(totalAmount)}
              </span>
              <Button
                type="button"
                size="sm"
                startIcon={<PlusIcon className="h-4 w-4" />}
                onClick={handleOpenExpenseModal}
              >
                Record Expense
              </Button>
            </div>
          </div>

          <AdminDataTable
            columns={columns}
            rows={rows}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            loadingText="Loading expenses..."
            emptyIcon={<DollarLineIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No expenses recorded"
            pagination={pagination}
            onPageChange={setPage}
            itemLabel="expenses"
          />
        </ComponentCard>
      </div>

      <ExpenseCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        editingCategory={editingCategory}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          onRefreshCategories();
        }}
      />

      <ExpenseFormModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        categories={categories}
        donations={donationsList}
        campaigns={campaigns}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
          onRefreshCategories();
        }}
      />
    </>
  );
};

export default ExpensesTab;
