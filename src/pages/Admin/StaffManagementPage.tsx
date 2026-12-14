import React, { useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { useModal } from "@/hooks/useModal";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  AdminDataTable,
  FormSelect,
  OneTimeCredentialsModal,
  STAFF_STATUS_BADGE,
  type AdminTableColumn,
  type OneTimeCredentialsData,
} from "@/components/admin/common";
import StaffFormModal from "@/components/admin/staff/StaffFormModal";
import {
  StaffCreateLoginModal,
  StaffStatusModal,
} from "@/components/admin/staff/StaffAccountModals";
import StaffRowActions from "@/components/admin/staff/StaffRowActions";
import { GroupIcon, PlusIcon } from "@/icons";
import {
  STAFF_STATUSES,
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  listStaff,
  resetUserPassword,
  setUserActive,
  type PaginationMeta,
  type StaffMember,
  type StaffStatus,
} from "@/services/admin";

const STATUS_OPTIONS = STAFF_STATUSES.map((st) => ({ value: st, label: st }));

const StaffManagementPage: React.FC = () => {
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebouncedValue(searchInput.trim(), 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  const formModal = useModal();
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [statusTarget, setStatusTarget] = useState<StaffMember | null>(null);
  const [loginTarget, setLoginTarget] = useState<StaffMember | null>(null);
  const [credentials, setCredentials] = useState<OneTimeCredentialsData | null>(null);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setPageError(null);
      try {
        const res = await listStaff({
          q: debouncedQuery || undefined,
          status: (statusFilter as StaffStatus) || undefined,
          page,
          limit: 15,
        });
        if (active) {
          setStaffList(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load staff."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [debouncedQuery, statusFilter, page, refreshTick]);

  const reload = (msg?: string) => {
    if (msg) {
      setPageError(null);
      setPageSuccess(msg);
    }
    setRefreshTick((t) => t + 1);
  };

  const handleToggleLogin = async (staff: StaffMember) => {
    if (!staff.account) return;
    setBusyUserId(staff.account.userId);
    try {
      const res = await setUserActive(staff.account.userId, !staff.account.isActive);
      reload(res.message);
    } catch (err: unknown) {
      setPageError(getApiErrorMessage(err, "Failed to update account."));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleResetPassword = async (staff: StaffMember) => {
    if (!staff.account) return;
    setBusyUserId(staff.account.userId);
    try {
      const res = await resetUserPassword(staff.account.userId);
      setCredentials({
        title: "Temporary Password Reset",
        fullName: staff.fullName,
        role: res.data.role,
        email: staff.account.email,
        username: res.data.username,
        tempPassword: res.data.tempPassword,
      });
      reload(res.message);
    } catch (err: unknown) {
      setPageError(getApiErrorMessage(err, "Failed to reset password."));
    } finally {
      setBusyUserId(null);
    }
  };

  const columns: AdminTableColumn<StaffMember>[] = [
    {
      key: "name",
      header: "Staff",
      render: (s) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{s.fullName}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {s.designation}{s.qualification ? ` / ${s.qualification}` : ""}
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "CNIC & Phone",
      render: (s) => (
        <div className="text-xs text-gray-600 dark:text-gray-300">
          <div className="font-mono">{s.cnic}</div>
          <div className="text-gray-500 dark:text-gray-400">{s.contactNumber}</div>
        </div>
      ),
    },
    {
      key: "salary",
      header: "Salary / Hired",
      render: (s) => (
        <div className="text-xs">
          <div className="font-medium text-gray-800 dark:text-white/90">{formatCurrency(s.basicSalary)}</div>
          <div className="text-gray-500 dark:text-gray-400">{formatDisplayDate(s.hireDate)}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <Badge size="sm" color={STAFF_STATUS_BADGE[s.status]}>{s.status}</Badge>,
    },
    {
      key: "account",
      header: "Portal Login",
      render: (s) =>
        s.account ? (
          <div className="space-y-1">
            <div className="text-xs font-medium text-gray-800 dark:text-white/90">{s.account.email}</div>
            <Badge size="sm" color={s.account.isActive ? "success" : "error"}>
              {s.account.isActive ? "Active" : "Disabled"}
            </Badge>
          </div>
        ) : (
          <Badge size="sm" color="light">No Login</Badge>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (s) => (
        <StaffRowActions
          staff={s}
          isBusy={Boolean(s.account && busyUserId === s.account.userId)}
          onEdit={() => { setEditingStaff(s); formModal.openModal(); }}
          onChangeStatus={() => setStatusTarget(s)}
          onCreateLogin={() => setLoginTarget(s)}
          onToggleLogin={() => handleToggleLogin(s)}
          onResetPassword={() => handleResetPassword(s)}
        />
      ),
    },
  ];

  return (
    <div>
      <PageMeta title="Staff & Teachers | Madrassa MIS" description="Manage staff and teachers." />
      <PageBreadcrumb pageTitle="Staff & Teachers" />

      <div className="space-y-6">
        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Faculty & Staff" desc="Manage staff profiles and portal logins.">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="w-full sm:max-w-xs">
                <SecureInput preset="plainText" maxLength={100} value={searchInput} onValueChange={(v) => { setSearchInput(v); setPage(1); }} placeholder="Search name, CNIC, or phone..." aria-label="Search staff" validateOnBlur={false} />
              </div>
              <FormSelect ariaLabel="Filter by status" value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} options={STATUS_OPTIONS} emptyOptionLabel="All Statuses" containerClassName="w-40" />
            </div>
            <Button size="sm" startIcon={<PlusIcon className="size-4" />} onClick={() => { setEditingStaff(null); formModal.openModal(); }}>
              Add Staff
            </Button>
          </div>

          <AdminDataTable columns={columns} rows={staffList} rowKey={(s) => s.id} isLoading={isLoading} loadingText="Loading staff..." emptyIcon={<GroupIcon className="size-8" />} emptyTitle="No staff found" emptyDescription="Add a staff member or adjust your filters." pagination={pagination} onPageChange={setPage} itemLabel="staff" />
        </ComponentCard>
      </div>

      <StaffFormModal
        key={`${formModal.isOpen ? "open" : "closed"}-${editingStaff?.id ?? "new"}`}
        isOpen={formModal.isOpen}
        onClose={formModal.closeModal}
        editingStaff={editingStaff}
        onSaved={(msg, created) => {
          if (created?.account.tempPassword) {
            setCredentials({ title: "Teacher Account Created", fullName: created.fullName, role: created.account.role, email: created.account.email, username: created.account.username, tempPassword: created.account.tempPassword });
          }
          reload(msg);
        }}
      />

      <StaffStatusModal
        key={statusTarget ? `${statusTarget.id}-${statusTarget.status}` : "closed"}
        staff={statusTarget}
        onClose={() => setStatusTarget(null)}
        onSaved={(msg) => reload(msg)}
      />

      <StaffCreateLoginModal
        key={loginTarget?.id ?? "none-login"}
        staff={loginTarget}
        onClose={() => setLoginTarget(null)}
        onCreated={(msg, fullName, acc) => {
          if (acc.tempPassword) {
            setCredentials({ title: "Teacher Account Created", fullName, role: acc.role, email: acc.email, username: acc.username, tempPassword: acc.tempPassword });
          }
          reload(msg);
        }}
      />

      <OneTimeCredentialsModal credentials={credentials} onClose={() => setCredentials(null)} />
    </div>
  );
};

export default StaffManagementPage;
