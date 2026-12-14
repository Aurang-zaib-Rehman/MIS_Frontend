import React, { useEffect, useMemo, useState } from "react";
import { DollarLineIcon, PlusIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import Label from "@/components/form/Label";
import { SecureInput } from "@/components/security";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { AdminDataTable, ApiErrorAlert, FormSelect } from "@/components/admin/common";
import {
  getLocalYearMonth,
  listFeeVouchers,
  VOUCHER_STATUSES,
  type Darja,
  type FeeVoucherRecord,
  type PaginationMeta,
  type VoucherStatus,
} from "@/services/admin";
import { buildFeeVoucherColumns } from "./feeVoucherColumns";
import GenerateVouchersModal from "./GenerateVouchersModal";
import TakePaymentModal from "./TakePaymentModal";
import VoucherDiscountCancelModal from "./VoucherDiscountCancelModal";
import VoucherReceiptModal from "./VoucherReceiptModal";

interface FeeVouchersTabProps {
  darjas: Darja[];
}

const FeeVouchersTab: React.FC<FeeVouchersTabProps> = ({ darjas }) => {
  const [defaultMonth] = useState(() => getLocalYearMonth());
  const [month, setMonth] = useState(defaultMonth);
  const [status, setStatus] = useState("");
  const [darjaId, setDarjaId] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<FeeVoucherRecord[]>([]);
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

  const [isGenOpen, setIsGenOpen] = useState(false);
  const [payingVoucher, setPayingVoucher] = useState<FeeVoucherRecord | null>(null);
  const [actionModal, setActionModal] = useState<{
    mode: "discount" | "cancel";
    voucher: FeeVoucherRecord;
  } | null>(null);
  const [receiptVoucherId, setReceiptVoucherId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await listFeeVouchers({
          month: month || undefined,
          status: (status as VoucherStatus) || undefined,
          darjaId: darjaId ? Number(darjaId) : undefined,
          overdue: overdueOnly ? true : undefined,
          q: debouncedSearch.trim() || undefined,
          page,
          limit: 20,
        });
        if (!active) return;
        setRows(res.data);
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
  }, [month, status, darjaId, overdueOnly, debouncedSearch, page, reloadKey]);

  const columns = useMemo(
    () =>
      buildFeeVoucherColumns({
        onPay: setPayingVoucher,
        onDiscount: (v) => setActionModal({ mode: "discount", voucher: v }),
        onCancel: (v) => setActionModal({ mode: "cancel", voucher: v }),
        onPrint: setReceiptVoucherId,
      }),
    [],
  );

  return (
    <>
      <ComponentCard title="Monthly Fee Vouchers">
        <ApiErrorAlert error={error} onRetry={() => setReloadKey((k) => k + 1)} />
        {successMsg && <Alert variant="success" title="Success" message={successMsg} />}

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:flex-1">
            <div>
              <Label htmlFor="voucher-filter-month">Month</Label>
              <input
                id="voucher-filter-month"
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              />
            </div>

            <FormSelect
              label="Status"
              value={status}
              onChange={(v) => {
                setStatus(v);
                setPage(1);
              }}
              options={VOUCHER_STATUSES.map((s) => ({ value: s, label: s }))}
              emptyOptionLabel="All statuses"
            />

            <FormSelect
              label="Darja"
              value={darjaId}
              onChange={(v) => {
                setDarjaId(v);
                setPage(1);
              }}
              options={darjas.map((d) => ({ value: String(d.id), label: d.name }))}
              emptyOptionLabel="All Darjas"
            />

            <SecureInput
              label="Search"
              preset="plainText"
              value={search}
              onValueChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Name, admission or voucher"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={overdueOnly ? "primary" : "outline"}
              size="sm"
              onClick={() => {
                setOverdueOnly((p) => !p);
                setPage(1);
              }}
            >
              {overdueOnly ? "Overdue Only: On" : "Overdue Only"}
            </Button>
            <Button
              type="button"
              size="sm"
              startIcon={<PlusIcon className="h-4 w-4" />}
              onClick={() => setIsGenOpen(true)}
            >
              Generate Vouchers
            </Button>
          </div>
        </div>

        <AdminDataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          isLoading={isLoading}
          loadingText="Loading fee vouchers..."
          emptyIcon={<DollarLineIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No fee vouchers found"
          emptyDescription="Generate vouchers for this month or adjust filters."
          pagination={pagination}
          onPageChange={setPage}
          itemLabel="vouchers"
        />
      </ComponentCard>

      <GenerateVouchersModal
        isOpen={isGenOpen}
        onClose={() => setIsGenOpen(false)}
        darjas={darjas}
        defaultMonth={month || defaultMonth}
        onGenerated={(msg) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
        }}
      />

      <TakePaymentModal
        voucher={payingVoucher}
        onClose={() => setPayingVoucher(null)}
        onPaid={(msg, id) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
          setReceiptVoucherId(id);
        }}
      />

      <VoucherDiscountCancelModal
        mode={actionModal?.mode ?? null}
        voucher={actionModal?.voucher ?? null}
        onClose={() => setActionModal(null)}
        onUpdated={(msg) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
        }}
      />

      <VoucherReceiptModal
        key={receiptVoucherId ?? "closed"}
        voucherId={receiptVoucherId}
        onClose={() => setReceiptVoucherId(null)}
      />
    </>
  );
};

export default FeeVouchersTab;
