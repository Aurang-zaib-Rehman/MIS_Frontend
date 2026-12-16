import React, { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import { SecureInput } from "@/components/security";
import { FormDateInput, FormSelect } from "@/components/admin/common";
import {
  toIsoDateOnly,
  type AddExamSubjectPayload,
  type Course,
  type ExamDetail,
  type ExamSubjectRecord,
  type StaffMember,
  type UpdateExamSubjectPayload,
} from "@/services/admin";

interface ExamSubjectFormProps {
  exam: ExamDetail;
  courses: Course[];
  staffList: StaffMember[];
  editingSubject: ExamSubjectRecord | null;
  isSubmitting: boolean;
  onCancelEdit: () => void;
  onAdd: (payload: AddExamSubjectPayload) => Promise<void>;
  onUpdate: (courseId: number, payload: UpdateExamSubjectPayload) => Promise<void>;
  onValidationError: (message: string) => void;
}

const ExamSubjectForm: React.FC<ExamSubjectFormProps> = ({
  exam,
  courses,
  staffList,
  editingSubject,
  isSubmitting,
  onCancelEdit,
  onAdd,
  onUpdate,
  onValidationError,
}) => {
  const [courseId, setCourseId] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [passingMarks, setPassingMarks] = useState("40");
  const [examDate, setExamDate] = useState("");
  const [staffId, setStaffId] = useState("");

  useEffect(() => {
    let active = true;
    const sync = async () => {
      await Promise.resolve();
      if (!active) return;
      if (editingSubject) {
        setCourseId(String(editingSubject.subject.id));
        setTotalMarks(String(editingSubject.totalMarks));
        setPassingMarks(String(editingSubject.passingMarks));
        setExamDate(toIsoDateOnly(editingSubject.examDate));
        setStaffId(String(editingSubject.teacher.id));
      } else {
        setCourseId("");
        setTotalMarks("100");
        setPassingMarks("40");
        setExamDate(toIsoDateOnly(exam.startDate));
        setStaffId("");
      }
    };
    void sync();
    return () => {
      active = false;
    };
  }, [editingSubject, exam.startDate]);

  const assignedIds = new Set(exam.subjects.map((s) => s.subject.id));
  const availableCourses = editingSubject
    ? courses
    : courses.filter((c) => !assignedIds.has(c.id));

  const marksLocked = Boolean(editingSubject && editingSubject.resultCount > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(totalMarks);
    const passing = passingMarks.trim() === "" ? undefined : Number(passingMarks);

    if (!editingSubject && !courseId) {
      onValidationError("Please select a subject.");
      return;
    }
    if (!Number.isFinite(total) || total <= 0) {
      onValidationError("Total marks must be a positive number.");
      return;
    }
    if (passing !== undefined && (!Number.isFinite(passing) || passing < 0 || passing > total)) {
      onValidationError("Passing marks must be between 0 and total marks.");
      return;
    }

    if (editingSubject) {
      const payload: UpdateExamSubjectPayload = {
        examDate: examDate || null,
        staffId: staffId ? Number(staffId) : undefined,
      };
      if (!marksLocked) {
        payload.totalMarks = total;
        if (passing !== undefined) payload.passingMarks = passing;
      }
      await onUpdate(editingSubject.subject.id, payload);
      return;
    }

    await onAdd({
      courseId: Number(courseId),
      totalMarks: total,
      passingMarks: passing,
      examDate: examDate || null,
      staffId: staffId ? Number(staffId) : undefined,
    });
    setCourseId("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/40"
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
          {editingSubject ? `Edit Paper: ${editingSubject.subject.title}` : "Add Subject Paper"}
        </p>
        {editingSubject && (
          <Button type="button" variant="outline" size="sm" onClick={onCancelEdit}>
            Cancel Edit
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <FormSelect
          label="Subject"
          required
          value={courseId}
          onChange={setCourseId}
          disabled={Boolean(editingSubject)}
          options={availableCourses.map((c) => ({
            value: String(c.id),
            label: c.subjectTitle,
          }))}
          emptyOptionLabel={availableCourses.length ? "Select subject" : "All subjects added"}
        />

        <SecureInput
          label="Total Marks"
          preset="integer"
          required
          disabled={marksLocked}
          value={totalMarks}
          onValueChange={setTotalMarks}
        />

        <SecureInput
          label="Passing Marks"
          preset="integer"
          disabled={marksLocked}
          value={passingMarks}
          onValueChange={setPassingMarks}
          placeholder="Default 40%"
        />

        <FormDateInput
          label="Paper Date"
          value={examDate}
          min={toIsoDateOnly(exam.startDate)}
          max={toIsoDateOnly(exam.endDate)}
          onChange={setExamDate}
        />

        <FormSelect
          label="Examiner (Optional)"
          value={staffId}
          onChange={setStaffId}
          options={staffList.map((s) => ({
            value: String(s.id),
            label: s.fullName,
          }))}
          emptyOptionLabel="Use assigned teacher"
        />

        <div className="flex items-end">
          <Button
            type="submit"
            size="sm"
            className="w-full"
            disabled={isSubmitting || (!editingSubject && availableCourses.length === 0)}
          >
            {isSubmitting ? "Saving..." : editingSubject ? "Update Paper" : "Add Paper"}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default ExamSubjectForm;
