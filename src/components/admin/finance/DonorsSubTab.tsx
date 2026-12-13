import React, { useState } from "react";
import { GroupIcon, PencilIcon, PlusIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { AdminDataTable, type AdminTableColumn } from "@/components/admin/common";
import { formatCurrency, type DonorRecord } from "@/services/admin";
import DonorFormModal from "./DonorFormModal";

interface DonorsSubTabProps {
  donors: DonorRecord[];
  isLoading: boolean;
  onSaved: (message: string) => void;
}

const DonorsSubTab: React.FC<DonorsSubTabProps> = ({ donors, isLoading, onSaved }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDonor, setEditingDonor] = useState<DonorRecord | null>(null);

  const columns: AdminTableColumn<DonorRecord>[] = [
    {
      key: "name",
      header: "Donor",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.donorName}</p>
          <p className="text-xs text-gray-500">{r.contact ?? "No phone"}</p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (r) => (
        <Badge color="light" size="sm">
          {r.donorType}
        </Badge>
      ),
    },
    {
      key: "total",
      header: "Total Donated",
      render: (r) => (
        <div>
          <p className="text-sm font-semibold text-success-600 dark:text-success-400">
            {formatCurrency(r.totalDonated)}
          </p>
          <p className="text-xs text-gray-500">{r.donationsCount} donation(s)</p>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "end",
      render: (r) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          startIcon={<PencilIcon className="h-3.5 w-3.5" />}
          onClick={() => {
            setEditingDonor(r);
            setIsModalOpen(true);
          }}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          startIcon={<PlusIcon className="h-4 w-4" />}
          onClick={() => {
            setEditingDonor(null);
            setIsModalOpen(true);
          }}
        >
          Add Donor
        </Button>
      </div>

      <AdminDataTable
        columns={columns}
        rows={donors}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyIcon={<GroupIcon className="h-7 w-7 text-gray-400" />}
        emptyTitle="No donors registered"
      />

      <DonorFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingDonor={editingDonor}
        onSaved={onSaved}
      />
    </>
  );
};

export default DonorsSubTab;
