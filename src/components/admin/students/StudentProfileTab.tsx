import React, { useState } from "react";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { formatPakistaniPhone, validateAndSanitizeField } from "@/utils/security";
import { FormDateInput, ModalFooter } from "@/components/admin/common";
import {
  getApiErrorMessage,
  toIsoDateOnly,
  updateStudent,
  type StudentRecord,
} from "@/services/admin";

interface StudentProfileTabProps {
  student: StudentRecord;
  onClose: () => void;
  onSaved: (updated: StudentRecord, message: string) => void;
}

const StudentProfileTab: React.FC<StudentProfileTabProps> = ({
  student,
  onClose,
  onSaved,
}) => {
  const [fullName, setFullName] = useState(student.fullName);
  const [dateOfBirth, setDateOfBirth] = useState(toIsoDateOnly(student.dateOfBirth));
  const [admissionDate, setAdmissionDate] = useState(toIsoDateOnly(student.admissionDate));
  const [monthlyFee, setMonthlyFee] = useState(String(student.monthlyFee));
  const [cnicFormB, setCnicFormB] = useState(student.cnicFormB ?? "");
  const [contactNumber, setContactNumber] = useState(
    student.contactNumber ? formatPakistaniPhone(student.contactNumber) : "",
  );
  const [emergencyContact, setEmergencyContact] = useState(
    student.emergencyContact ? formatPakistaniPhone(student.emergencyContact) : "",
  );
  const [currentAddress, setCurrentAddress] = useState(student.currentAddress);
  const [permanentAddress, setPermanentAddress] = useState(student.permanentAddress ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nameCheck = validateAndSanitizeField(fullName, {
      preset: "personName", required: true, minLength: 2, maxLength: 150, label: "Full Name",
    });
    if (!nameCheck.valid) return setError(nameCheck.error ?? "Invalid name.");

    const feeCheck = validateAndSanitizeField(monthlyFee, {
      preset: "decimal", min: 0, max: 99999999.99, label: "Monthly Fee",
    });
    if (monthlyFee.trim() !== "" && !feeCheck.valid) {
      return setError(feeCheck.error ?? "Invalid monthly fee.");
    }

    const opt = (val: string, preset: "cnic" | "pkPhone" | "multilineText", label: string, maxLength?: number) => {
      if (!val.trim()) return { ok: true as const, value: null as string | null };
      const r = validateAndSanitizeField(val, { preset, maxLength, label });
      return r.valid
        ? { ok: true as const, value: String(r.sanitized) }
        : { ok: false as const, error: r.error ?? `Invalid ${label.toLowerCase()}.` };
    };

    const fb = opt(cnicFormB, "cnic", "CNIC / Form-B");
    if (!fb.ok) return setError(fb.error);
    const phone = opt(contactNumber, "pkPhone", "Student Phone");
    if (!phone.ok) return setError(phone.error);
    const emer = opt(emergencyContact, "pkPhone", "Emergency Phone");
    if (!emer.ok) return setError(emer.error);
    const perm = opt(permanentAddress, "multilineText", "Permanent Address", 500);
    if (!perm.ok) return setError(perm.error);

    const curAddr = validateAndSanitizeField(currentAddress, {
      preset: "multilineText", required: true, minLength: 1, maxLength: 500, label: "Current Address",
    });
    if (!curAddr.valid) return setError(curAddr.error ?? "Current address is required.");

    setIsSaving(true);
    try {
      const res = await updateStudent(student.id, {
        fullName: String(nameCheck.sanitized),
        dateOfBirth,
        admissionDate,
        monthlyFee: monthlyFee.trim() === "" ? 0 : Number(feeCheck.sanitized),
        cnicFormB: fb.value,
        contactNumber: phone.value,
        emergencyContact: emer.value,
        currentAddress: String(curAddr.sanitized),
        permanentAddress: perm.value,
      });
      onSaved(res.data, res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to update student."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <Alert variant="error" title="Error" message={error} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Full Name" preset="personName" required minLength={2} maxLength={150} value={fullName} onValueChange={setFullName} disabled={isSaving} />
        <SecureInput label="Monthly Fee (PKR)" preset="decimal" min={0} max={99999999.99} value={monthlyFee} onValueChange={setMonthlyFee} disabled={isSaving} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormDateInput label="Date of Birth" value={dateOfBirth} onChange={setDateOfBirth} disabled={isSaving} />
        <FormDateInput label="Admission Date" value={admissionDate} onChange={setAdmissionDate} disabled={isSaving} />
        <SecureInput label="CNIC / Form-B" preset="cnic" value={cnicFormB} onValueChange={setCnicFormB} placeholder="17301-1234567-1" disabled={isSaving} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Student Phone" preset="pkPhone" value={contactNumber} onValueChange={setContactNumber} placeholder="0300-1234567" disabled={isSaving} />
        <SecureInput label="Emergency Phone" preset="pkPhone" value={emergencyContact} onValueChange={setEmergencyContact} placeholder="0301-7654321" disabled={isSaving} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureTextArea label="Current Address" required minLength={1} maxLength={500} rows={2} value={currentAddress} onValueChange={setCurrentAddress} disabled={isSaving} />
        <SecureTextArea label="Permanent Address" maxLength={500} rows={2} value={permanentAddress} onValueChange={setPermanentAddress} disabled={isSaving} />
      </div>

      <ModalFooter onCancel={onClose} cancelLabel="Close" submitLabel="Save Profile" isLoading={isSaving} />
    </form>
  );
};

export default StudentProfileTab;
