import React, { useEffect, useState } from "react";
import { DocsIcon, DollarLineIcon, PlusIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  FormDateInput,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  listDonations,
  type CampaignRecord,
  type DonationRecord,
  type DonorRecord,
  type PaginationMeta,
} from "@/services/admin";
import DonationFormModal from "./DonationFormModal";
import DonationReceiptModal from "./DonationReceiptModal";

interface DonationsTabProps {
  donors: DonorRecord[];
  campaigns: CampaignRecord[];
  onDataChanged: () => void;
}

const DonationsTab: React.FC<DonationsTabProps> = ({
  donors,
  campaigns,
  onDataChanged,
}) => {
  const [donorId, setDonorId] = useState("");
  const [fundraisingId, setFundraisingId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState<DonationRecord[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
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
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [receiptDonation, setReceiptDonation] = useState<DonationRecord | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await listDonations({
          donorId: donorId ? Number(donorId) : undefined,
          fundraisingId: fundraisingId ? Number(fundraisingId) : undefined,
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
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load donations."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [donorId, fundraisingId, fromDate, toDate, page, reloadKey]);

  const activeCampaigns = campaigns.filter((c) => c.status === "Active");

  const columns: AdminTableColumn<DonationRecord>[] = [
    {
      key: "receipt",
      header: "Receipt",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.receiptNo}</p>
          <p className="text-xs text-gray-500">{formatDisplayDate(r.date)}</p>
        </div>
      ),
    },
    {
      key: "donor",
      header: "Donor",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.donor.name}</p>
          <p className="text-xs text-gray-500">{r.donor.type}</p>
        </div>
      ),
    },
    {
      key: "campaign",
      header: "Campaign / Purpose",
      render: (r) => (
        <div className="text-sm">
          <p className="text-gray-800 dark:text-white/90">{r.campaign?.title ?? "General Fund"}</p>
          {r.purpose && <p className="text-xs text-gray-500">{r.purpose}</p>}
        </div>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (r) => (
        <Badge color="light" size="sm">
          {r.method}
        </Badge>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (r) => (
        <span className="text-sm font-semibold text-success-600 dark:text-success-400">
          {formatCurrency(r.amount)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Receipt",
      align: "end",
      render: (r) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<DocsIcon className="h-3.5 w-3.5" />}
          onClick={() => setReceiptDonation(r)}
        >
          Print
        </Button>
      ),
    },
  ];

  return (
    <>
      <ComponentCard title="Donations">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}
        {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:flex-1">
            <FormSelect
              label="Donor"
              value={donorId}
              onChange={(v) => {
                setDonorId(v);
                setPage(1);
              }}
              options={donors.map((d) => ({ value: String(d.id), label: d.donorName }))}
              emptyOptionLabel="All donors"
            />
            <FormSelect
              label="Campaign"
              value={fundraisingId}
              onChange={(v) => {
                setFundraisingId(v);
                setPage(1);
              }}
              options={campaigns.map((c) => ({ value: String(c.id), label: c.campaignTitle }))}
              emptyOptionLabel="All campaigns"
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
            <span className="rounded-lg border border-success-200 bg-success-50 px-3 py-2 text-xs font-semibold text-success-700 dark:border-success-500/30 dark:bg-success-500/10 dark:text-success-300">
              Total: {formatCurrency(totalAmount)}
            </span>
            <Button
              type="button"
              size="sm"
              startIcon={<PlusIcon className="h-4 w-4" />}
              onClick={() => setIsAddOpen(true)}
            >
              Record Donation
            </Button>
          </div>
        </div>

        <AdminDataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          isLoading={isLoading}
          loadingText="Loading donations..."
          emptyIcon={<DollarLineIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No donations found"
          pagination={pagination}
          onPageChange={setPage}
          itemLabel="donations"
        />
      </ComponentCard>

      <DonationFormModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        donors={donors}
        activeCampaigns={activeCampaigns}
        onSaved={(msg, donation) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
          setReceiptDonation(donation);
          onDataChanged();
        }}
      />

      <DonationReceiptModal
        donation={receiptDonation}
        onClose={() => setReceiptDonation(null)}
      />
    </>
  );
};

export default DonationsTab;
