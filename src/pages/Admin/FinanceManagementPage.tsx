import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import {
  getApiErrorMessage,
  listCampaigns,
  listDonors,
  listExpenseCategories,
  type CampaignRecord,
  type DonorRecord,
  type ExpenseCategoryRecord,
} from "@/services/admin";
import DonationsTab from "@/components/admin/finance/DonationsTab";
import DonorsAndCampaignsTab from "@/components/admin/finance/DonorsAndCampaignsTab";
import ExpensesTab from "@/components/admin/finance/ExpensesTab";
import FinanceReportsTab from "@/components/admin/finance/FinanceReportsTab";

type FinanceTabKey = "donations" | "donors" | "expenses" | "reports";

const FINANCE_TABS: TabOption<FinanceTabKey>[] = [
  { key: "donations", label: "Donations" },
  { key: "donors", label: "Donors & Campaigns" },
  { key: "expenses", label: "Expenses" },
  { key: "reports", label: "Financial Reports" },
];

const FinanceManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<FinanceTabKey>("donations");
  const [donors, setDonors] = useState<DonorRecord[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [categories, setCategories] = useState<ExpenseCategoryRecord[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadLookups = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const [donorsRes, campaignsRes, catRows] = await Promise.all([
          listDonors({ limit: 100 }),
          listCampaigns({ limit: 100 }),
          listExpenseCategories(),
        ]);
        if (!active) return;
        setDonors(donorsRes.data);
        setCampaigns(campaignsRes.data);
        setCategories(catRows);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load finance reference data."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void loadLookups();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const refreshAll = () => setReloadKey((k) => k + 1);

  return (
    <>
      <PageMeta
        title="Finance & Donations | Madrassa MIS"
        description="Manage donors, fundraising campaigns, donations, expenses, and financial reports."
      />
      <div className="print:hidden">
        <PageBreadcrumb pageTitle="Finance & Donations" />
      </div>

      <div className="space-y-6">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <div className="print:hidden">
          <TabSwitch
            tabs={FINANCE_TABS}
            activeKey={activeTab}
            onChange={setActiveTab}
            ariaLabel="Finance sections"
          />
        </div>

        {activeTab === "donations" && (
          <DonationsTab donors={donors} campaigns={campaigns} onDataChanged={refreshAll} />
        )}
        {activeTab === "donors" && (
          <DonorsAndCampaignsTab
            donors={donors}
            campaigns={campaigns}
            isLoading={isLoading}
            onRefresh={refreshAll}
          />
        )}
        {activeTab === "expenses" && (
          <ExpensesTab
            categories={categories}
            campaigns={campaigns}
            onRefreshCategories={refreshAll}
          />
        )}
        {activeTab === "reports" && <FinanceReportsTab />}
      </div>
    </>
  );
};

export default FinanceManagementPage;
