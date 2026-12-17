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
  STUDENT_STATUS_BADGE,
  TabSwitch,
  type AdminTableColumn,
  type OneTimeCredentialsData,
  type TabOption,
} from "@/components/admin/common";
import AdmitStudentModal from "@/components/admin/students/AdmitStudentModal";
import StudentDetailsModal from "@/components/admin/students/StudentDetailsModal";
import ExitRecordsTab from "@/components/admin/students/ExitRecordsTab";
import { GroupIcon, PencilIcon, PlusIcon } from "@/icons";
import {
  STUDENT_STATUSES,
  formatCurrency,
  formatDisplayDate,
  getApiErrorMessage,
  listCourses,
  listDarjas,
  listDepartments,
  listSessions,
  listStudents,
  type AcademicSession,
  type Course,
  type Darja,
  type Department,
  type PaginationMeta,
  type StudentRecord,
  type StudentStatus,
} from "@/services/admin";

type PageTab = "directory" | "exits";

const PAGE_TABS: TabOption<PageTab>[] = [
  { key: "directory", label: "Students Directory" },
  { key: "exits", label: "Exit / Kharij Records" },
];

const STATUS_OPTIONS = STUDENT_STATUSES.map((st) => ({ value: st, label: st }));

const StudentsManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PageTab>("directory");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebouncedValue(searchInput.trim(), 300);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  const admitModal = useModal();
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [credentials, setCredentials] = useState<OneTimeCredentialsData | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      listDepartments(),
      listDarjas(),
      listSessions(),
      listCourses({ status: "Active" }),
    ])
      .then(([depts, dj, sess, activeCourses]) => {
        if (active) {
          setDepartments(depts);
          setDarjas(dj);
          setSessions(sess);
          setCourses(activeCourses);
        }
      })
      .catch((err: unknown) => {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load academic data."));
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setPageError(null);
      try {
        const res = await listStudents({
          q: debouncedQuery || undefined,
          departmentId: departmentFilter ? Number(departmentFilter) : undefined,
          status: (statusFilter as StudentStatus) || undefined,
          page,
          limit: 15,
        });
        if (active) {
          setStudents(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load students."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [debouncedQuery, departmentFilter, statusFilter, page, refreshTick]);

  const reloadAll = (msg?: string) => {
    if (msg) {
      setPageError(null);
      setPageSuccess(msg);
    }
    setRefreshTick((t) => t + 1);
  };

  const columns: AdminTableColumn<StudentRecord>[] = [
    {
      key: "student",
      header: "Student",
      render: (s) => (
        <div>
          <div className="text-sm font-medium text-gray-800 dark:text-white/90">{s.fullName}</div>
          <div className="font-mono text-xs text-gray-500 dark:text-gray-400">
            {s.admissionNo} / {formatDisplayDate(s.admissionDate)}
          </div>
        </div>
      ),
    },
    {
      key: "dept",
      header: "Department",
      render: (s) => (
        <div className="text-xs">
          <div className="font-medium text-gray-800 dark:text-white/90">{s.department.name}</div>
          <div className="text-gray-500 dark:text-gray-400">{formatCurrency(s.monthlyFee)}/mo</div>
        </div>
      ),
    },
    {
      key: "guardian",
      header: "Guardian",
      render: (s) => (
        <div className="text-xs text-gray-600 dark:text-gray-300">
          <div>{s.guardian.fullName} ({s.guardian.relationship})</div>
          <div className="text-gray-500 dark:text-gray-400">{s.guardian.contactNumber}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (s) => <Badge size="sm" color={STUDENT_STATUS_BADGE[s.status]}>{s.status}</Badge>,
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
      key: "manage",
      header: "Manage",
      align: "end",
      render: (s) => (
        <Button size="sm" variant="outline" startIcon={<PencilIcon className="size-3.5" />} onClick={() => setSelectedStudent(s)} className="py-1.5! px-3! text-xs!">
          Manage
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageMeta title="Students & Admissions | Madrassa MIS" description="Manage students and admissions." />
      <PageBreadcrumb pageTitle="Students & Admissions" />

      <div className="space-y-6">
        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Students & Exits" desc="Manage admissions, enrollments, and exits.">
          <TabSwitch tabs={PAGE_TABS} activeKey={activeTab} onChange={setActiveTab} ariaLabel="Student views" />

          {activeTab === "directory" ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                  <div className="w-full sm:max-w-xs">
                    <SecureInput preset="plainText" maxLength={100} value={searchInput} onValueChange={(v) => { setSearchInput(v); setPage(1); }} placeholder="Search student, adm no, guardian..." aria-label="Search students" validateOnBlur={false} />
                  </div>
                  <FormSelect ariaLabel="Filter by department" value={departmentFilter} onChange={(v) => { setDepartmentFilter(v); setPage(1); }} options={departments.map((d) => ({ value: String(d.id), label: d.name }))} emptyOptionLabel="All Departments" containerClassName="w-48" />
                  <FormSelect ariaLabel="Filter by status" value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} options={STATUS_OPTIONS} emptyOptionLabel="All Statuses" containerClassName="w-40" />
                </div>
                <Button size="sm" startIcon={<PlusIcon className="size-4" />} onClick={admitModal.openModal} disabled={departments.length === 0}>
                  Admit Student
                </Button>
              </div>

              {departments.length === 0 && !isLoading && (
                <Alert variant="info" title="Department Required" message="Add a department under Academics first." />
              )}

              <AdminDataTable columns={columns} rows={students} rowKey={(s) => s.id} isLoading={isLoading} loadingText="Loading students..." emptyIcon={<GroupIcon className="size-8" />} emptyTitle="No students found" emptyDescription="Admit a student or adjust your filters." pagination={pagination} onPageChange={setPage} itemLabel="students" />
            </div>
          ) : (
            <ExitRecordsTab refreshSignal={refreshTick} />
          )}
        </ComponentCard>
      </div>

      <AdmitStudentModal
        key={admitModal.isOpen ? "open" : "closed"}
        isOpen={admitModal.isOpen}
        onClose={admitModal.closeModal}
        departments={departments}
        darjas={darjas}
        sessions={sessions}
        courses={courses}
        onAdmitted={(msg, created) => {
          reloadAll(msg);
          if (created?.account.tempPassword) {
            setCredentials({ title: "Student Account Created", fullName: created.fullName, role: created.account.role, email: created.account.email, username: created.account.username, tempPassword: created.account.tempPassword });
          }
        }}
      />

      {selectedStudent && (
        <StudentDetailsModal key={selectedStudent.id} student={selectedStudent} darjas={darjas} sessions={sessions} courses={courses} onClose={() => setSelectedStudent(null)} onDirectoryChanged={reloadAll} onShowCredentials={setCredentials} />
      )}

      <OneTimeCredentialsModal credentials={credentials} onClose={() => setCredentials(null)} />
    </div>
  );
};

export default StudentsManagementPage;
