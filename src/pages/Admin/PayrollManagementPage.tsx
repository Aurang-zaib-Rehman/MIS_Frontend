import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import { getApiErrorMessage, listStaff, type StaffMember } from "@/services/admin";
import PayrollListTab from "@/components/admin/payroll/PayrollListTab";
import PayrollReportTab from "@/components/admin/payroll/PayrollReportTab";

type PayrollTabKey = "payroll" | "report";

const PAYROLL_TABS: TabOption<PayrollTabKey>[] = [
  { key: "payroll", label: "Monthly Payroll & Slips" },
  { key: "report", label: "Payroll Summary Report" },
];

const PayrollManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PayrollTabKey>("payroll");
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const res = await listStaff({ status: "Active", limit: 100 });
        if (active) setStaffList(res.data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load staff list."));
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
        title="Staff Payroll | Madrassa MIS"
        description="Generate monthly payroll, adjust allowances/deductions, record payments, and print salary slips."
      />
      <div className="print:hidden">
        <PageBreadcrumb pageTitle="Staff Payroll" />
      </div>

      <div className="space-y-6">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <div className="print:hidden">
          <TabSwitch
            tabs={PAYROLL_TABS}
            activeKey={activeTab}
            onChange={setActiveTab}
            ariaLabel="Payroll sections"
          />
        </div>

        {activeTab === "payroll" ? (
          <PayrollListTab staffList={staffList} />
        ) : (
          <PayrollReportTab />
        )}
      </div>
    </>
  );
};

export default PayrollManagementPage;
