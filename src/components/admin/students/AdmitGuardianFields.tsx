import React from "react";
import { SecureInput, SecureTextArea } from "@/components/security";
import type { AdmitFormValues } from "./admitStudentValidation";

interface AdmitGuardianFieldsProps {
  values: AdmitFormValues;
  errors: Record<string, string>;
  disabled: boolean;
  onChange: <K extends keyof AdmitFormValues>(key: K, val: AdmitFormValues[K]) => void;
}

const AdmitGuardianFields: React.FC<AdmitGuardianFieldsProps> = ({
  values,
  errors,
  disabled,
  onChange,
}) => (
  <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
    <div>
      <h5 className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
        2. Guardian Information
      </h5>
      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
        Existing guardian CNICs are linked automatically.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <SecureInput label="Guardian CNIC" preset="cnic" required value={values.guardianCnic} onValueChange={(v) => onChange("guardianCnic", v)} error={errors.guardianCnic} placeholder="17301-1234567-1" disabled={disabled} />
      <SecureInput label="Guardian Name" preset="personName" required minLength={2} maxLength={150} value={values.guardianName} onValueChange={(v) => onChange("guardianName", v)} error={errors.guardianName} placeholder="e.g. Haji Abdul Rehman" disabled={disabled} />
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SecureInput label="Relationship" preset="plainText" required minLength={1} maxLength={50} value={values.relationship} onValueChange={(v) => onChange("relationship", v)} error={errors.relationship} placeholder="Father / Uncle" disabled={disabled} />
      <SecureInput label="Guardian Phone" preset="pkPhone" required value={values.guardianContact} onValueChange={(v) => onChange("guardianContact", v)} error={errors.guardianContact} placeholder="0300-1234567" disabled={disabled} />
      <SecureInput label="Occupation (Optional)" preset="plainText" maxLength={100} value={values.guardianOccupation} onValueChange={(v) => onChange("guardianOccupation", v)} error={errors.guardianOccupation} placeholder="e.g. Business" disabled={disabled} />
    </div>

    <SecureTextArea label="Guardian Address (Optional)" maxLength={500} rows={2} value={values.guardianAddress} onValueChange={(v) => onChange("guardianAddress", v)} error={errors.guardianAddress} placeholder="Residential address..." disabled={disabled} />
  </div>
);

export default AdmitGuardianFields;
