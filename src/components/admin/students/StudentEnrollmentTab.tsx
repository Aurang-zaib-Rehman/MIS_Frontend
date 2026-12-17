import React, { useEffect, useMemo, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureTextArea } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import {
  EmptyState,
  FormDateInput,
  FormSelect,
} from "@/components/admin/common";
import {
  enrollStudent,
  formatDisplayDate,
  getApiErrorMessage,
  getLocalIsoDate,
  listEnrollments,
  transferEnrollment,
  type AcademicSession,
  type Course,
  type Darja,
  type EnrollmentRecord,
  type StudentRecord,
} from "@/services/admin";
import DarjaCoursesPreview from "./DarjaCoursesPreview";

interface StudentEnrollmentTabProps {
  student: StudentRecord;
  darjas: Darja[];
  sessions: AcademicSession[];
  courses: Course[];
  onSuccess: (message: string) => void;
}

const StudentEnrollmentTab: React.FC<StudentEnrollmentTabProps> = ({
  student,
  darjas,
  sessions,
  courses,
  onSuccess,
}) => {
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const deptDarjas = useMemo(
    () => darjas.filter((d) => d.departmentId === student.department.id),
    [darjas, student.department.id],
  );
  const activeSession = sessions.find((s) => s.status === "Active");

  const [selectedDarjaId, setSelectedDarjaId] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState(
    activeSession ? String(activeSession.id) : "",
  );
  const [enrollmentDate, setEnrollmentDate] = useState(() => getLocalIsoDate());
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await listEnrollments({ studentId: student.id, limit: 50 });
        if (active) setEnrollments(res.data);
      } catch (err: unknown) {
        if (active) setError(getApiErrorMessage(err, "Failed to load enrollments."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [student.id, refreshTick]);

  const current = enrollments.find((e) => e.status === "Current") ?? null;
  const candidates = current
    ? deptDarjas.filter((d) => d.id !== current.darja.id)
    : deptDarjas;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedDarjaId) return setError("Select a Darja.");

    let cleanRemarks: string | null = null;
    if (remarks.trim()) {
      const r = validateAndSanitizeField(remarks, { preset: "multilineText", maxLength: 500, label: "Remarks" });
      if (!r.valid) return setError(r.error ?? "Invalid remarks.");
      cleanRemarks = String(r.sanitized);
    }

    setIsSaving(true);
    try {
      const res = current
        ? await transferEnrollment(current.id, { darjaId: Number(selectedDarjaId), remarks: cleanRemarks })
        : await enrollStudent({
            studentId: student.id,
            darjaId: Number(selectedDarjaId),
            sessionId: selectedSessionId ? Number(selectedSessionId) : undefined,
            enrollmentDate: enrollmentDate || undefined,
            remarks: cleanRemarks,
          });
      setSelectedDarjaId("");
      setRemarks("");
      onSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save enrollment."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && <Alert variant="error" title="Error" message={error} />}

      {current && (
        <DarjaCoursesPreview
          darjaId={current.darja.id}
          darjaName={current.darja.name}
          sessionName={current.session.name}
          courses={courses}
          mode="enrollment"
        />
      )}

      {student.status === "Active" ? (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/40">
          <div>
            <h5 className="text-sm font-semibold text-gray-800 dark:text-white/90">
              {current ? `Transfer from ${current.darja.name}` : `Enroll in ${student.department.name}`}
            </h5>
            {current && (
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                Previous enrollment is kept in history.
              </p>
            )}
          </div>

          {deptDarjas.length === 0 ? (
            <Alert variant="warning" title="No Darjas" message={`Add Darjas under ${student.department.name} first.`} />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormSelect
                  label={current ? "Target Darja" : "Darja"}
                  required
                  value={selectedDarjaId}
                  onChange={setSelectedDarjaId}
                  options={candidates.map((d) => ({ value: String(d.id), label: `${d.name} (Level ${d.levelOrder})` }))}
                  emptyOptionLabel="Select Darja"
                  disabled={isSaving}
                />

                {!current && (
                  <FormSelect
                    label="Session"
                    value={selectedSessionId}
                    onChange={setSelectedSessionId}
                    options={sessions.map((s) => ({ value: String(s.id), label: `${s.name} (${s.status})` }))}
                    emptyOptionLabel="Active Session"
                    disabled={isSaving}
                  />
                )}
              </div>

              {!current && (
                <FormDateInput label="Enrollment Date" value={enrollmentDate} onChange={setEnrollmentDate} disabled={isSaving} />
              )}

              <SecureTextArea label="Remarks (Optional)" maxLength={500} rows={2} value={remarks} onValueChange={setRemarks} placeholder="Optional note..." disabled={isSaving} />

              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={isSaving || candidates.length === 0}>
                  {isSaving ? "Saving..." : current ? "Transfer" : "Enroll"}
                </Button>
              </div>
            </>
          )}
        </form>
      ) : (
        <Alert variant="info" title="Enrollment Locked" message={`Only Active students can be enrolled (current: ${student.status}).`} />
      )}

      <div>
        <h5 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">History</h5>
        {isLoading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading history...</p>
        ) : enrollments.length === 0 ? (
          <EmptyState title="No enrollments yet" />
        ) : (
          <div className="space-y-2">
            {enrollments.map((enr) => (
              <div key={enr.id} className="rounded-xl border border-gray-200 p-3.5 dark:border-gray-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-gray-800 dark:text-white/90">{enr.darja.name}</span>
                  <Badge size="sm" color={enr.status === "Current" ? "success" : enr.status === "Transferred" ? "warning" : "light"}>
                    {enr.status}
                  </Badge>
                  {enr.promotionStatus && <Badge size="sm" color="info">{enr.promotionStatus}</Badge>}
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {enr.session.name} / Enrolled {formatDisplayDate(enr.enrollmentDate)}
                  {enr.remarks ? ` / ${enr.remarks}` : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentEnrollmentTab;
