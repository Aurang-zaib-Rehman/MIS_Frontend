import React, { useState } from "react";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import { ApiErrorAlert, TabSwitch, type TabOption } from "@/components/admin/common";
import type { CampaignRecord, DonorRecord } from "@/services/admin";
import DonorsSubTab from "./DonorsSubTab";
import CampaignsSubTab from "./CampaignsSubTab";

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

  const handleSuccess = (msg: string) => {
    setErrorMsg(null);
    setSuccessMsg(msg);
    onRefresh();
  };

  return (
    <ComponentCard title="Donors & Fundraising Campaigns">
      <ApiErrorAlert error={errorMsg} />
      {successMsg && <Alert variant="success" title="Saved" message={successMsg} />}

      <TabSwitch
        tabs={SUB_TABS}
        activeKey={subTab}
        onChange={setSubTab}
        ariaLabel="Donors and campaigns toggle"
        compact
      />

      {subTab === "donors" ? (
        <DonorsSubTab donors={donors} isLoading={isLoading} onSaved={handleSuccess} />
      ) : (
        <CampaignsSubTab
          campaigns={campaigns}
          isLoading={isLoading}
          onSuccess={handleSuccess}
          onError={(msg) => {
            setSuccessMsg(null);
            setErrorMsg(msg);
          }}
        />
      )}
    </ComponentCard>
  );
};

export default DonorsAndCampaignsTab;
