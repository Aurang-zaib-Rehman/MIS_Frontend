import React, { useMemo } from "react";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, FormSelect } from "@/components/admin/common";
import type { Course, Darja, Department } from "@/services/admin";
import type { AdmitFormValues } from "./admitStudentValidation";
import DarjaCoursesPreview from "./DarjaCoursesPreview";

interface AdmitStudentFieldsProps {
  values: AdmitFormValues;
  errors: Record<string, string>;
  departments: Department[];
  darjas: Darja[];
  courses: Course[];
  hasActiveSession: boolean;
  disabled: boolean;
  onChange: <K extends keyof AdmitFormValues>(key: K, val: AdmitFormValues[K]) => void;
}

const AdmitStudentFields: React.FC<AdmitStudentFieldsProps> = ({
  values,
  errors,
  departments,
  darjas,
  courses,
  hasActiveSession,
  disabled,
  onChange,
}) => {
  const deptOptions = useMemo(
    () => departments.map((d) => ({ value: String(d.id), label: d.name })),
    [departments],
  );

  const filteredDarjas = useMemo(() => {
    const deptId = Number(values.departmentId);
    if (!deptId) return [];
    return darjas
      .filter((d) => d.departmentId === deptId)
      .sort((a, b) => a.levelOrder - b.levelOrder);
  }, [darjas, values.departmentId]);

  const darjaOptions = useMemo(
    () =>
      filteredDarjas.map((d) => ({
        value: String(d.id),
        label: `${d.name} (Level ${d.levelOrder})`,
      })),
    [filteredDarjas],
  );

  const handleDepartmentChange = (nextDeptId: string) => {
    onChange("departmentId", nextDeptId);
    onChange("darjaId", "");
  };

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <h5 className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
        1. Student Information
      </h5>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Admission Number" preset="username" required minLength={3} maxLength={30} value={values.admissionNo} onValueChange={(v) => onChange("admissionNo", v)} error={errors.admissionNo} placeholder="e.g. ADM-2026-001" disabled={disabled} />
        <SecureInput label="Full Name" preset="personName" required minLength={2} maxLength={150} value={values.fullName} onValueChange={(v) => onChange("fullName", v)} error={errors.fullName} placeholder="e.g. Muhammad Bilal" disabled={disabled} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormDateInput label="Date of Birth" required value={values.dateOfBirth} onChange={(v) => onChange("dateOfBirth", v)} error={errors.dateOfBirth} disabled={disabled} />
        <FormDateInput label="Admission Date" required value={values.admissionDate} onChange={(v) => onChange("admissionDate", v)} error={errors.admissionDate} disabled={disabled} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect label="Department" required value={values.departmentId} onChange={handleDepartmentChange} options={deptOptions} emptyOptionLabel="Select Department" error={errors.departmentId} disabled={disabled} />
        <FormSelect
          label="Darja"
          required
          value={values.darjaId}
          onChange={(v) => onChange("darjaId", v)}
          options={darjaOptions}
          emptyOptionLabel={
            !values.departmentId
              ? "Select Department first"
              : !hasActiveSession
                ? "No active academic session"
                : darjaOptions.length === 0
                  ? "No Darjas in this department"
                  : "Select Darja"
          }
          error={errors.darjaId}
          disabled={disabled || !values.departmentId || !hasActiveSession || darjaOptions.length === 0}
        />
      </div>

      {Number(values.darjaId) > 0 && (
        <DarjaCoursesPreview
          darjaId={Number(values.darjaId)}
          courses={courses}
          mode="admission"
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Monthly Fee (PKR)" preset="decimal" min={0} max={99999999.99} value={values.monthlyFee} onValueChange={(v) => onChange("monthlyFee", v)} error={errors.monthlyFee} placeholder="0" disabled={disabled} />
        <SecureInput label="Student CNIC / Form-B (Optional)" preset="cnic" value={values.cnicFormB} onValueChange={(v) => onChange("cnicFormB", v)} error={errors.cnicFormB} placeholder="17301-1234567-1" disabled={disabled} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Student Phone (Optional)" preset="pkPhone" value={values.contactNumber} onValueChange={(v) => onChange("contactNumber", v)} error={errors.contactNumber} placeholder="0300-1234567" disabled={disabled} />
        <SecureInput label="Emergency Phone (Optional)" preset="pkPhone" value={values.emergencyContact} onValueChange={(v) => onChange("emergencyContact", v)} error={errors.emergencyContact} placeholder="0301-7654321" disabled={disabled} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureTextArea label="Current Address" required minLength={1} maxLength={500} rows={2} value={values.currentAddress} onValueChange={(v) => onChange("currentAddress", v)} error={errors.currentAddress} placeholder="Current address..." disabled={disabled} />
        <SecureTextArea label="Permanent Address (Optional)" maxLength={500} rows={2} value={values.permanentAddress} onValueChange={(v) => onChange("permanentAddress", v)} error={errors.permanentAddress} placeholder="Permanent address..." disabled={disabled} />
      </div>
    </div>
  );
};

export default AdmitStudentFields;
