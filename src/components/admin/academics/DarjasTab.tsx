import React, { useMemo, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { ListIcon, PencilIcon, PlusIcon } from "@/icons";
import type { Darja, Department } from "@/services/admin";
import DarjaFormModal from "./DarjaFormModal";

interface DarjasTabProps {
  departments: Department[];
  darjas: Darja[];
  isLoading: boolean;
  onRefresh: () => void;
  onSuccess: (message: string) => void;
}

const DarjasTab: React.FC<DarjasTabProps> = ({
  departments,
  darjas,
  isLoading,
  onRefresh,
  onSuccess,
}) => {
  const [departmentFilter, setDepartmentFilter] = useState("");
  const modal = useModal();
  const [editing, setEditing] = useState<Darja | null>(null);

  const filteredDarjas = useMemo(() => {
    if (!departmentFilter) return darjas;
    const id = Number(departmentFilter);
    return darjas.filter((d) => d.departmentId === id);
  }, [darjas, departmentFilter]);

  const deptOptions = useMemo(
    () => departments.map((d) => ({ value: String(d.id), label: d.name })),
    [departments],
  );

  const columns: AdminTableColumn<Darja>[] = [
    {
      key: "name",
      header: "Darja / Class",
      render: (d) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {d.name}
        </span>
      ),
    },
    {
      key: "dept",
      header: "Department",
      render: (d) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {d.departmentName}
        </span>
      ),
    },
    {
      key: "level",
      header: "Level",
      render: (d) => (
        <Badge size="sm" color="primary">
          Level {d.levelOrder}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (d) => (
        <Button
          size="sm"
          variant="outline"
          startIcon={<PencilIcon className="size-3.5" />}
          onClick={() => {
            setEditing(d);
            modal.openModal();
          }}
          className="py-1.5! px-3! text-xs!"
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <FormSelect
            ariaLabel="Filter by department"
            value={departmentFilter}
            onChange={setDepartmentFilter}
            options={deptOptions}
            emptyOptionLabel="All Departments"
            containerClassName="w-52"
          />
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {filteredDarjas.length} total
          </span>
        </div>

        <Button
          size="sm"
          startIcon={<PlusIcon className="size-4" />}
          onClick={() => {
            setEditing(null);
            modal.openModal();
          }}
          disabled={departments.length === 0}
        >
          Add Darja
        </Button>
      </div>

      {departments.length === 0 && !isLoading && (
        <Alert
          variant="info"
          title="Department Required"
          message="Add a department first."
        />
      )}

      <AdminDataTable
        columns={columns}
        rows={filteredDarjas}
        rowKey={(d) => d.id}
        isLoading={isLoading}
        loadingText="Loading Darjas..."
        emptyIcon={<ListIcon className="size-8" />}
        emptyTitle="No Darjas found"
        emptyDescription="Add classes such as Oola, Sania, or Salisa."
      />

      <DarjaFormModal
        key={`${modal.isOpen ? "open" : "closed"}-${editing?.id ?? "new"}`}
        isOpen={modal.isOpen}
        onClose={modal.closeModal}
        editing={editing}
        departments={departments}
        defaultDepartmentId={departmentFilter}
        onSaved={(msg) => {
          onSuccess(msg);
          onRefresh();
        }}
      />
    </div>
  );
};

export default DarjasTab;
