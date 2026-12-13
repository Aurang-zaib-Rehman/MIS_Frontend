import React, { useState } from "react";
import Button from "@/components/ui/button/Button";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  type AdminTableColumn,
} from "@/components/admin/common";
import { FolderIcon, PencilIcon, PlusIcon } from "@/icons";
import type { Department } from "@/services/admin";
import DepartmentFormModal from "./DepartmentFormModal";

interface DepartmentsTabProps {
  departments: Department[];
  isLoading: boolean;
  onRefresh: () => void;
  onSuccess: (message: string) => void;
}

const DepartmentsTab: React.FC<DepartmentsTabProps> = ({
  departments,
  isLoading,
  onRefresh,
  onSuccess,
}) => {
  const modal = useModal();
  const [editing, setEditing] = useState<Department | null>(null);

  const columns: AdminTableColumn<Department>[] = [
    {
      key: "name",
      header: "Department",
      render: (d) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {d.name}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      className: "max-w-md",
      render: (d) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {d.description || "-"}
        </span>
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
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {departments.length} total
        </span>
        <Button
          size="sm"
          startIcon={<PlusIcon className="size-4" />}
          onClick={() => {
            setEditing(null);
            modal.openModal();
          }}
        >
          Add Department
        </Button>
      </div>

      <AdminDataTable
        columns={columns}
        rows={departments}
        rowKey={(d) => d.id}
        isLoading={isLoading}
        loadingText="Loading departments..."
        emptyIcon={<FolderIcon className="size-8" />}
        emptyTitle="No departments yet"
        emptyDescription="Add departments like Dars-e-Nizami, Hifz, or Nazra."
      />

      <DepartmentFormModal
        key={`${modal.isOpen ? "open" : "closed"}-${editing?.id ?? "new"}`}
        isOpen={modal.isOpen}
        onClose={modal.closeModal}
        editing={editing}
        onSaved={(msg) => {
          onSuccess(msg);
          onRefresh();
        }}
      />
    </div>
  );
};

export default DepartmentsTab;
