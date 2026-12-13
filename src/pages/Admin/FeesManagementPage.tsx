import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import {
  getApiErrorMessage,
  listDarjas,
  listDepartments,
  type Darja,
  type Department,
} from "@/services/admin";
import FeeVouchersTab from "@/components/admin/fees/FeeVouchersTab";
import FeeStructuresTab from "@/components/admin/fees/FeeStructuresTab";
import FeePaymentsHistoryTab from "@/components/admin/fees/FeePaymentsHistoryTab";
import FeeReportsTab from "@/components/admin/fees/FeeReportsTab";

type FeeTabKey = "vouchers" | "structures" | "payments" | "reports";

const FEE_TABS: TabOption<FeeTabKey>[] = [
  { key: "vouchers", label: "Fee Vouchers" },
  { key: "structures", label: "Fee Structures" },
  { key: "payments", label: "Payments History" },
  { key: "reports", label: "Dues & Reports" },
];

const FeesManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<FeeTabKey>("vouchers");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const [deptRows, darjaRows] = await Promise.all([listDepartments(), listDarjas()]);
        if (!active) return;
        setDepartments(deptRows);
        setDarjas(darjaRows);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load academic lookups."));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageMeta
        title="Fees & Vouchers | Madrassa MIS"
        description="Manage fee structures, monthly vouchers, payment receipts, and dues reports."
      />
      <div className="print:hidden">
        <PageBreadcrumb pageTitle="Fees & Vouchers" />
      </div>

      <div className="space-y-6">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <div className="print:hidden">
          <TabSwitch
            tabs={FEE_TABS}
            activeKey={activeTab}
            onChange={setActiveTab}
            ariaLabel="Fee management sections"
          />
        </div>

        {activeTab === "vouchers" && <FeeVouchersTab darjas={darjas} />}
        {activeTab === "structures" && (
          <FeeStructuresTab departments={departments} darjas={darjas} />
        )}
        {activeTab === "payments" && <FeePaymentsHistoryTab />}
        {activeTab === "reports" && <FeeReportsTab darjas={darjas} />}
      </div>
    </>
  );
};

export default FeesManagementPage;
