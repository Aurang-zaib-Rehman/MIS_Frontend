import React from "react";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormDateInput, FormSelect } from "@/components/admin/common";
import type { Department } from "@/services/admin";
import type { AdmitFormValues } from "./admitStudentValidation";

interface AdmitStudentFieldsProps {
  values: AdmitFormValues;
  errors: Record<string, string>;
  departments: Department[];
  disabled: boolean;
  onChange: <K extends keyof AdmitFormValues>(key: K, val: AdmitFormValues[K]) => void;
}

const AdmitStudentFields: React.FC<AdmitStudentFieldsProps> = ({
  values,
  errors,
  departments,
  disabled,
  onChange,
}) => {
  const deptOptions = departments.map((d) => ({
    value: String(d.id),
    label: d.name,
  }));

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <h5 className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
        1. Student Information
      </h5>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Admission Number" preset="username" required minLength={3} maxLength={30} value={values.admissionNo} onValueChange={(v) => onChange("admissionNo", v)} error={errors.admissionNo} placeholder="e.g. ADM-2026-001" disabled={disabled} />
        <SecureInput label="Full Name" preset="personName" required minLength={2} maxLength={150} value={values.fullName} onValueChange={(v) => onChange("fullName", v)} error={errors.fullName} placeholder="e.g. Muhammad Bilal" disabled={disabled} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormDateInput label="Date of Birth" required value={values.dateOfBirth} onChange={(v) => onChange("dateOfBirth", v)} error={errors.dateOfBirth} disabled={disabled} />
        <FormDateInput label="Admission Date" required value={values.admissionDate} onChange={(v) => onChange("admissionDate", v)} error={errors.admissionDate} disabled={disabled} />
        <FormSelect label="Department" required value={values.departmentId} onChange={(v) => onChange("departmentId", v)} options={deptOptions} emptyOptionLabel="Select department" error={errors.departmentId} disabled={disabled} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Monthly Fee (PKR)" preset="decimal" min={0} max={99999999.99} value={values.monthlyFee} onValueChange={(v) => onChange("monthlyFee", v)} error={errors.monthlyFee} placeholder="0" disabled={disabled} />
        <SecureInput label="CNIC / Form-B (Optional)" preset="cnic" value={values.cnicFormB} onValueChange={(v) => onChange("cnicFormB", v)} error={errors.cnicFormB} placeholder="17301-1234567-1" disabled={disabled} />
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
