import React, { useState } from "react";
import { GroupIcon, PencilIcon, PlusIcon, ShootingStarIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { SecureTextArea } from "@/components/security";
import {
  AdminDataTable,
  CAMPAIGN_STATUS_BADGE,
  ConfirmDialog,
  ModalFooter,
  TabSwitch,
  type AdminTableColumn,
  type TabOption,
} from "@/components/admin/common";
import {
  changeCampaignStatus,
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  type CampaignRecord,
  type CampaignStatus,
  type DonorRecord,
} from "@/services/admin";
import DonorFormModal from "./DonorFormModal";
import CampaignFormModal from "./CampaignFormModal";

interface DonorsAndCampaignsTabProps {
  donors: DonorRecord[];
  campaigns: CampaignRecord[];
  isLoading: boolean;
  onRefresh: () => void;
}

type SubTabKey = "donors" | "campaigns";
const SUB_TABS: TabOption<SubTabKey>[] = [
  { key: "donors", label: "Donors" },
  { key: "campaigns", label: "Fundraising Campaigns" },
];

const DonorsAndCampaignsTab: React.FC<DonorsAndCampaignsTabProps> = ({
  donors,
  campaigns,
  isLoading,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<SubTabKey>("donors");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isDonorModalOpen, setIsDonorModalOpen] = useState(false);
  const [editingDonor, setEditingDonor] = useState<DonorRecord | null>(null);

  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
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
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await changeCampaignStatus(statusTarget.campaign.id, statusTarget.status);
      setSuccessMsg(res.message);
      setStatusTarget(null);
      onRefresh();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to update campaign status."));
    } finally {
      setIsActing(false);
    }
  };

  const handleCancelCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    if (cancelReason.trim().length < 5) {
      setErrorMsg("Cancellation reason must be at least 5 characters.");
      return;
    }
    setIsActing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await changeCampaignStatus(cancelTarget.id, "Cancelled", cancelReason.trim());
      setSuccessMsg(res.message);
      setCancelTarget(null);
      setCancelReason("");
      onRefresh();
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to cancel campaign."));
    } finally {
      setIsActing(false);
    }
  };

  const donorColumns: AdminTableColumn<DonorRecord>[] = [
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
            setIsDonorModalOpen(true);
          }}
        >
          Edit
        </Button>
      ),
    },
  ];

  const campaignColumns: AdminTableColumn<CampaignRecord>[] = [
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
              <div
                className="h-full rounded-full bg-brand-500"
                style={{ width: `${pct}%` }}
              />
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
                setIsCampaignModalOpen(true);
              }}
            >
              Edit
            </Button>
          )}
          {r.status === "Planned" && (
            <Button
              type="button"
              size="sm"
              onClick={() => setStatusTarget({ campaign: r, status: "Active" })}
            >
              Activate
            </Button>
          )}
          {r.status === "Active" && (
            <Button
              type="button"
              size="sm"
              onClick={() => setStatusTarget({ campaign: r, status: "Completed" })}
            >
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
      <ComponentCard title="Donors & Fundraising Campaigns">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}
        {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabSwitch
            tabs={SUB_TABS}
            activeKey={subTab}
            onChange={setSubTab}
            ariaLabel="Donors and campaigns toggle"
            compact
          />

          {subTab === "donors" ? (
            <Button
              type="button"
              size="sm"
              startIcon={<PlusIcon className="h-4 w-4" />}
              onClick={() => {
                setEditingDonor(null);
                setIsDonorModalOpen(true);
              }}
            >
              Add Donor
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              startIcon={<PlusIcon className="h-4 w-4" />}
              onClick={() => {
                setEditingCampaign(null);
                setIsCampaignModalOpen(true);
              }}
            >
              Create Campaign
            </Button>
          )}
        </div>

        {subTab === "donors" ? (
          <AdminDataTable
            columns={donorColumns}
            rows={donors}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyIcon={<GroupIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No donors registered"
          />
        ) : (
          <AdminDataTable
            columns={campaignColumns}
            rows={campaigns}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No fundraising campaigns yet"
          />
        )}
      </ComponentCard>

      <DonorFormModal
        isOpen={isDonorModalOpen}
        onClose={() => setIsDonorModalOpen(false)}
        editingDonor={editingDonor}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          onRefresh();
        }}
      />

      <CampaignFormModal
        isOpen={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        editingCampaign={editingCampaign}
        onSaved={(msg) => {
          setSuccessMsg(msg);
          onRefresh();
        }}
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

export default DonorsAndCampaignsTab;
