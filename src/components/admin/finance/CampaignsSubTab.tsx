import React, { useState } from "react";
import { PlusIcon, ShootingStarIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { SecureTextArea } from "@/components/security";
import {
  AdminDataTable,
  CAMPAIGN_STATUS_BADGE,
  ConfirmDialog,
  ModalFooter,
  type AdminTableColumn,
} from "@/components/admin/common";
import {
  changeCampaignStatus,
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  type CampaignRecord,
  type CampaignStatus,
} from "@/services/admin";
import CampaignFormModal from "./CampaignFormModal";

interface CampaignsSubTabProps {
  campaigns: CampaignRecord[];
  isLoading: boolean;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const CampaignsSubTab: React.FC<CampaignsSubTabProps> = ({
  campaigns,
  isLoading,
  onSuccess,
  onError,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<CampaignRecord | null>(null);
  const [statusTarget, setStatusTarget] = useState<{
    campaign: CampaignRecord;
    status: CampaignStatus;
  } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CampaignRecord | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isActing, setIsActing] = useState(false);

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    setIsActing(true);
    try {
      const res = await changeCampaignStatus(statusTarget.campaign.id, statusTarget.status);
      setStatusTarget(null);
      onSuccess(res.message);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to update campaign status."));
    } finally {
      setIsActing(false);
    }
  };

  const handleCancelCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    if (cancelReason.trim().length < 5) {
      onError("Cancellation reason must be at least 5 characters.");
      return;
    }
    setIsActing(true);
    try {
      const res = await changeCampaignStatus(cancelTarget.id, "Cancelled", cancelReason.trim());
      setCancelTarget(null);
      setCancelReason("");
      onSuccess(res.message);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to cancel campaign."));
    } finally {
      setIsActing(false);
    }
  };

  const columns: AdminTableColumn<CampaignRecord>[] = [
    {
      key: "title",
      header: "Campaign",
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{r.campaignTitle}</p>
          <p className="text-xs text-gray-500">
            {formatDisplayDate(r.startDate)}
            {r.endDate ? ` to ${formatDisplayDate(r.endDate)}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "progress",
      header: "Progress",
      render: (r) => {
        const pct = Math.min(100, Math.max(0, r.percentCollected));
        return (
          <div className="min-w-44 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-gray-800 dark:text-white/90">
                {formatCurrency(r.collected)}
              </span>
              <span className="text-gray-500">{r.percentCollected}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-gray-500">
              Target: {formatCurrency(r.targetAmount)} | Balance: {formatCurrency(r.balance)}
            </p>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge color={CAMPAIGN_STATUS_BADGE[r.status]} size="sm">
          {r.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (r) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {(r.status === "Planned" || r.status === "Active") && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingCampaign(r);
                setIsModalOpen(true);
              }}
            >
              Edit
            </Button>
          )}
          {r.status === "Planned" && (
            <Button size="sm" onClick={() => setStatusTarget({ campaign: r, status: "Active" })}>
              Activate
            </Button>
          )}
          {r.status === "Active" && (
            <Button size="sm" onClick={() => setStatusTarget({ campaign: r, status: "Completed" })}>
              Complete
            </Button>
          )}
          {(r.status === "Planned" || r.status === "Active") && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCancelTarget(r);
                setCancelReason("");
              }}
            >
              Cancel
            </Button>
          )}
        </div>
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
            setEditingCampaign(null);
            setIsModalOpen(true);
          }}
        >
          Create Campaign
        </Button>
      </div>

      <AdminDataTable
        columns={columns}
        rows={campaigns}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
        emptyTitle="No fundraising campaigns yet"
      />

      <CampaignFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingCampaign={editingCampaign}
        onSaved={onSuccess}
      />

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleConfirmStatus}
        title="Update Campaign Status"
        message={
          statusTarget
            ? `Move "${statusTarget.campaign.campaignTitle}" to ${statusTarget.status}?`
            : ""
        }
        confirmLabel="Confirm"
        isLoading={isActing}
      />

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => !isActing && setCancelTarget(null)}
        className="max-w-md p-6 sm:p-8"
      >
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Cancel Campaign
        </h4>
        <form onSubmit={handleCancelCampaign} className="mt-4 space-y-4">
          <SecureTextArea
            label="Cancellation Reason"
            required
            rows={3}
            maxLength={300}
            value={cancelReason}
            onValueChange={setCancelReason}
          />
          <ModalFooter
            onCancel={() => setCancelTarget(null)}
            submitLabel="Cancel Campaign"
            isLoading={isActing}
          />
        </form>
      </Modal>
    </>
  );
};

export default CampaignsSubTab;
