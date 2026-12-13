import React, { useEffect, useMemo, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import { DocsIcon, PencilIcon, PlusIcon } from "@/icons";
import {
  getApiErrorMessage,
  listCourses,
  setCourseStatus,
  type Course,
  type CourseStatus,
  type Darja,
  type Department,
} from "@/services/admin";
import CourseFormModal from "./CourseFormModal";

const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

interface CoursesTabProps {
  departments: Department[];
  darjas: Darja[];
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const CoursesTab: React.FC<CoursesTabProps> = ({
  departments,
  darjas,
  onSuccess,
  onError,
}) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [darjaFilter, setDarjaFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const modal = useModal();
  const [editing, setEditing] = useState<Course | null>(null);

  const darjaById = useMemo(
    () => new Map(darjas.map((d) => [d.id, d])),
    [darjas],
  );

  const darjasForFilter = useMemo(() => {
    if (!departmentFilter) return darjas;
    const deptId = Number(departmentFilter);
    return darjas.filter((d) => d.departmentId === deptId);
  }, [darjas, departmentFilter]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const data = await listCourses({
          darjaId: darjaFilter ? Number(darjaFilter) : undefined,
          status: (statusFilter as CourseStatus) || undefined,
        });
        if (active) setCourses(data);
      } catch (err: unknown) {
        if (active) onError(getApiErrorMessage(err, "Failed to load subjects."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [darjaFilter, statusFilter, refreshTick, onError]);

  const visibleCourses = useMemo(() => {
    if (!departmentFilter) return courses;
    const deptId = Number(departmentFilter);
    return courses.filter(
      (c) => darjaById.get(c.darjaId)?.departmentId === deptId,
    );
  }, [courses, departmentFilter, darjaById]);

  const handleToggleStatus = async (course: Course) => {
    const next: CourseStatus =
      course.status === "Active" ? "Inactive" : "Active";
    setTogglingId(course.id);
    try {
      const res = await setCourseStatus(course.id, next);
      onSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to update subject status."));
    } finally {
      setTogglingId(null);
    }
  };

  const columns: AdminTableColumn<Course>[] = [
    {
      key: "title",
      header: "Subject",
      render: (c) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {c.subjectTitle}
        </span>
      ),
    },
    {
      key: "darja",
      header: "Darja",
      render: (c) => {
        const parent = darjaById.get(c.darjaId);
        return (
          <div className="text-sm text-gray-600 dark:text-gray-300">
            <div>{c.darjaName}</div>
            {parent && <div className="text-xs text-gray-400">{parent.departmentName}</div>}
          </div>
        );
      },
    },
    {
      key: "credits",
      header: "Credits",
      render: (c) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {c.creditHours !== null ? c.creditHours : "-"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (c) => (
        <Badge size="sm" color={c.status === "Active" ? "success" : "light"}>
          {c.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (c) => (
        <div className="inline-flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            startIcon={<PencilIcon className="size-3.5" />}
            onClick={() => {
              setEditing(c);
              modal.openModal();
            }}
            className="py-1.5! px-3! text-xs!"
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={togglingId === c.id}
            onClick={() => handleToggleStatus(c)}
            className="py-1.5! px-3! text-xs!"
          >
            {c.status === "Active" ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <FormSelect
            ariaLabel="Filter by department"
            value={departmentFilter}
            onChange={(val) => {
              setDepartmentFilter(val);
              setDarjaFilter("");
            }}
            options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
            emptyOptionLabel="All Departments"
            containerClassName="w-48"
          />
          <FormSelect
            ariaLabel="Filter by Darja"
            value={darjaFilter}
            onChange={setDarjaFilter}
            options={darjasForFilter.map((d) => ({
              value: String(d.id),
              label: `${d.name} (${d.departmentName})`,
            }))}
            emptyOptionLabel="All Darjas"
            containerClassName="w-52"
          />
          <FormSelect
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
            emptyOptionLabel="All Statuses"
            containerClassName="w-36"
          />
        </div>

        <Button
          size="sm"
          startIcon={<PlusIcon className="size-4" />}
          onClick={() => {
            setEditing(null);
            modal.openModal();
          }}
          disabled={darjas.length === 0}
        >
          Add Subject
        </Button>
      </div>

      {darjas.length === 0 && !isLoading && (
        <Alert variant="info" title="Darja Required" message="Add a Darja first." />
      )}

      <AdminDataTable
        columns={columns}
        rows={visibleCourses}
        rowKey={(c) => c.id}
        isLoading={isLoading}
        loadingText="Loading subjects..."
        emptyIcon={<DocsIcon className="size-8" />}
        emptyTitle="No subjects found"
        emptyDescription="Add subjects to Darjas or adjust your filters."
      />

      <CourseFormModal
        key={`${modal.isOpen ? "open" : "closed"}-${editing?.id ?? "new"}`}
        isOpen={modal.isOpen}
        onClose={modal.closeModal}
        editing={editing}
        darjas={darjas}
        defaultDarjaId={darjaFilter || (darjasForFilter[0] ? String(darjasForFilter[0].id) : "")}
        onSaved={(msg) => {
          onSuccess(msg);
          setRefreshTick((t) => t + 1);
        }}
      />
    </div>
  );
};

export default CoursesTab;
