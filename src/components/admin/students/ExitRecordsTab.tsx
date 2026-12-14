import React, { useEffect, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  AdminDataTable,
  EXIT_TYPE_BADGE,
  FormDateInput,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { DocsIcon } from "@/icons";
import {
  ALL_EXIT_TYPES,
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  listExitRecords,
  type ExitRecord,
  type ExitType,
  type PaginationMeta,
} from "@/services/admin";

const EXIT_OPTIONS = ALL_EXIT_TYPES.map((t) => ({ value: t, label: t }));

interface ExitRecordsTabProps {
  refreshSignal: number;
}

const ExitRecordsTab: React.FC<ExitRecordsTabProps> = ({ refreshSignal }) => {
  const [records, setRecords] = useState<ExitRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebouncedValue(searchInput.trim(), 300);
  const [exitTypeFilter, setExitTypeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await listExitRecords({
          q: debouncedQuery || undefined,
          exitType: (exitTypeFilter as ExitType) || undefined,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          page,
          limit: 15,
        });
        if (active) {
          setRecords(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) setError(getApiErrorMessage(err, "Failed to load exit records."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [debouncedQuery, exitTypeFilter, fromDate, toDate, page, refreshSignal]);

  const columns: AdminTableColumn<ExitRecord>[] = [
    {
      key: "student",
      header: "Student",
      render: (r) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{r.student.fullName}</div>
          <div className="font-mono text-xs text-gray-500 dark:text-gray-400">{r.student.admissionNo}</div>
        </div>
      ),
    },
    {
      key: "guardian",
      header: "Guardian",
      render: (r) => (
        <div className="text-xs text-gray-600 dark:text-gray-300">
          <div>{r.guardian.fullName}</div>
          <div className="text-gray-500 dark:text-gray-400">{r.guardian.contactNumber}</div>
        </div>
      ),
    },
    {
      key: "type",
      header: "Exit Type / Date",
      render: (r) => (
        <div>
          <Badge size="sm" color={EXIT_TYPE_BADGE[r.exitType]}>{r.exitType}</Badge>
          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {formatDisplayDate(r.exitDate)}{r.approvedBy ? ` / ${r.approvedBy}` : ""}
          </div>
        </div>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      className: "max-w-xs",
      render: (r) => <span className="text-xs text-gray-600 dark:text-gray-300">{r.reason}</span>,
    },
    {
      key: "dues",
      header: "Dues",
      align: "end",
      render: (r) =>
        (r.outstandingFees ?? 0) > 0 ? (
          <Badge size="sm" color="error">{formatCurrency(r.outstandingFees)}</Badge>
        ) : (
          <Badge size="sm" color="success">Cleared</Badge>
        ),
    },
  ];

  const hasFilters = Boolean(searchInput || exitTypeFilter || fromDate || toDate);

  return (
    <div className="space-y-4">
      {error && <Alert variant="error" title="Error" message={error} />}

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:max-w-xs">
          <SecureInput preset="plainText" maxLength={100} value={searchInput} onValueChange={(v) => { setSearchInput(v); setPage(1); }} placeholder="Search student or admission no..." aria-label="Search exits" validateOnBlur={false} />
        </div>
        <FormSelect ariaLabel="Filter by exit type" value={exitTypeFilter} onChange={(v) => { setExitTypeFilter(v); setPage(1); }} options={EXIT_OPTIONS} emptyOptionLabel="All Exit Types" containerClassName="w-44" />
        <FormDateInput ariaLabel="From date" value={fromDate} onChange={(v) => { setFromDate(v); setPage(1); }} containerClassName="w-40" />
        <FormDateInput ariaLabel="To date" value={toDate} onChange={(v) => { setToDate(v); setPage(1); }} containerClassName="w-40" />
        {hasFilters && (
          <Button size="sm" variant="outline" onClick={() => { setSearchInput(""); setExitTypeFilter(""); setFromDate(""); setToDate(""); setPage(1); }} className="py-2! px-3! text-xs!">
            Clear
          </Button>
        )}
      </div>

      <AdminDataTable columns={columns} rows={records} rowKey={(r) => r.id} isLoading={isLoading} loadingText="Loading exit records..." emptyIcon={<DocsIcon className="size-8" />} emptyTitle="No exit records" emptyDescription="Withdrawals, transfers, and graduations appear here." pagination={pagination} onPageChange={setPage} itemLabel="records" />
    </div>
  );
};

export default ExitRecordsTab;
