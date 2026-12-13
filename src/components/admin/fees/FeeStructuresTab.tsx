import React, { useEffect, useState } from "react";
import { DollarLineIcon, PlusIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import {
  AdminDataTable,
  FormDateInput,
  FormSelect,
  ModalFooter,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  endFeeStructure,
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  listFeeStructures,
  type Darja,
  type Department,
  type FeeStructureRecord,
  type PaginationMeta,
} from "@/services/admin";
import FeeStructureFormModal from "./FeeStructureFormModal";

interface FeeStructuresTabProps {
  departments: Department[];
  darjas: Darja[];
}

const FeeStructuresTab: React.FC<FeeStructuresTabProps> = ({ departments, darjas }) => {
  const [scopeFilter, setScopeFilter] = useState("current");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<FeeStructureRecord[]>([]);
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

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [endingItem, setEndingItem] = useState<FeeStructureRecord | null>(null);
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isEnding, setIsEnding] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await listFeeStructures({
          current: scopeFilter === "current" ? true : undefined,
          page,
          limit: 20,
        });
        if (!active) return;
        setRows(res.data);
        setPagination(res.pagination);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load fee structures."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [scopeFilter, page, reloadKey]);

  const handleConfirmEnd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!endingItem || !endDate) return;
    setIsEnding(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await endFeeStructure(endingItem.id, endDate);
      setSuccessMsg(res.message);
      setEndingItem(null);
      setReloadKey((k) => k + 1);
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to end fee structure."));
    } finally {
      setIsEnding(false);
    }
  };

  const columns: AdminTableColumn<FeeStructureRecord>[] = [
    {
      key: "target",
      header: "Target",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.darja ? row.darja.name : row.department?.name ?? "-"}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.level} Rate{row.description ? ` | ${row.description}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Monthly Fee",
      render: (row) => (
        <span className="text-sm font-semibold text-gray-900 dark:text-white/90">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "dates",
      header: "Effective Period",
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {formatDisplayDate(row.effectiveFrom)} to{" "}
          {row.effectiveTo ? formatDisplayDate(row.effectiveTo) : "Ongoing"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge color={row.isCurrent ? "success" : "light"} size="sm">
          {row.isCurrent ? "Current" : "Ended / Scheduled"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "end",
      render: (row) =>
        row.isCurrent ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEndingItem(row);
              setEndDate(new Date().toISOString().slice(0, 10));
            }}
          >
            End Rate
          </Button>
        ) : (
          <span className="text-xs text-gray-400">-</span>
        ),
    },
  ];

  return (
    <>
      <ComponentCard title="Fee Structures">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}
        {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:w-56">
            <FormSelect
              label="Show"
              value={scopeFilter}
              onChange={(v) => {
                setScopeFilter(v);
                setPage(1);
              }}
              options={[
                { value: "current", label: "Current rates" },
                { value: "all", label: "All history" },
              ]}
            />
          </div>

          <Button
            type="button"
            size="sm"
            startIcon={<PlusIcon className="h-4 w-4" />}
            onClick={() => setIsCreateOpen(true)}
          >
            Add Fee Structure
          </Button>
        </div>

        <AdminDataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          isLoading={isLoading}
          loadingText="Loading fee structures..."
          emptyIcon={<DollarLineIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No fee structures found"
          emptyDescription="Add a Darja or Department monthly fee rate."
          pagination={pagination}
          onPageChange={setPage}
          itemLabel="structures"
        />
      </ComponentCard>

      <FeeStructureFormModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        departments={departments}
        darjas={darjas}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          setReloadKey((k) => k + 1);
        }}
      />

      <Modal
        isOpen={Boolean(endingItem)}
        onClose={() => !isEnding && setEndingItem(null)}
        className="max-w-md p-6 sm:p-8"
      >
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          End Fee Structure
        </h4>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Set the last active date before creating a replacement rate.
        </p>
        <form onSubmit={handleConfirmEnd} className="mt-5 space-y-4">
          <FormDateInput
            label="Effective End Date"
            required
            min={endingItem?.effectiveFrom.slice(0, 10)}
            value={endDate}
            onChange={setEndDate}
          />
          <ModalFooter
            onCancel={() => setEndingItem(null)}
            submitLabel="Set End Date"
            isLoading={isEnding}
          />
        </form>
      </Modal>
    </>
  );
};

export default FeeStructuresTab;
