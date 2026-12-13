import React, { useMemo, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import {
  FormDateInput,
  FormSelect,
  ModalFooter,
} from "@/components/admin/common";
import {
  createAssignment,
  getApiErrorMessage,
  type AcademicSession,
  type Course,
  type Darja,
  type StaffMember,
} from "@/services/admin";

interface AssignSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: AcademicSession[];
  darjas: Darja[];
  courses: Course[];
  teachers: StaffMember[];
  onSaved: (message: string) => void;
}

const AssignSubjectModal: React.FC<AssignSubjectModalProps> = ({
  isOpen,
  onClose,
  sessions,
  darjas,
  courses,
  teachers,
  onSaved,
}) => {
  const activeSession = sessions.find((s) => s.status === "Active");
  const [sessionId, setSessionId] = useState(
    activeSession ? String(activeSession.id) : "",
  );
  const [darjaFilter, setDarjaFilter] = useState("");
  const [courseId, setCourseId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [assignedFrom, setAssignedFrom] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const activeCourses = useMemo(() => {
    return courses.filter(
      (c) =>
        c.status === "Active" &&
        (!darjaFilter || c.darjaId === Number(darjaFilter)),
    );
  }, [courses, darjaFilter]);

  const activeTeachers = useMemo(
    () => teachers.filter((t) => t.status === "Active"),
    [teachers],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!courseId) return setError("Select a subject.");
    if (!staffId) return setError("Select a teacher.");

    setIsSaving(true);
    try {
      const res = await createAssignment({
        courseId: Number(courseId),
        staffId: Number(staffId),
        sessionId: sessionId ? Number(sessionId) : undefined,
        assignedFrom: assignedFrom || undefined,
      });
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to assign subject."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Assign Teacher to Subject
        </h4>

        {error && (
          <div className="mt-4">
            <Alert variant="error" title="Error" message={error} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormSelect
              label="Academic Session"
              value={sessionId}
              onChange={setSessionId}
              options={sessions.map((s) => ({
                value: String(s.id),
                label: `${s.name} (${s.status})`,
              }))}
              emptyOptionLabel="Active Session"
              disabled={isSaving}
            />
            <FormSelect
              label="Filter by Darja"
              value={darjaFilter}
              onChange={(v) => {
                setDarjaFilter(v);
                setCourseId("");
              }}
              options={darjas.map((d) => ({
                value: String(d.id),
                label: `${d.name} (${d.departmentName})`,
              }))}
              emptyOptionLabel="All Darjas"
              disabled={isSaving}
            />
          </div>

          <FormSelect
            label="Subject"
            required
            value={courseId}
            onChange={(v) => {
              setCourseId(v);
              if (error) setError(null);
            }}
            options={activeCourses.map((c) => ({
              value: String(c.id),
              label: `${c.subjectTitle} (${c.darjaName})`,
            }))}
            emptyOptionLabel="Select subject"
            disabled={isSaving}
          />

          <FormSelect
            label="Teacher"
            required
            value={staffId}
            onChange={(v) => {
              setStaffId(v);
              if (error) setError(null);
            }}
            options={activeTeachers.map((t) => ({
              value: String(t.id),
              label: `${t.fullName} (${t.designation})`,
            }))}
            emptyOptionLabel="Select teacher"
            disabled={isSaving}
          />

          <FormDateInput
            label="Assigned From"
            value={assignedFrom}
            onChange={setAssignedFrom}
            disabled={isSaving}
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel="Assign Teacher"
          loadingLabel="Assigning..."
          isLoading={isSaving}
        />
      </form>
    </Modal>
  );
};

export default AssignSubjectModal;
