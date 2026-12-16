import React, { useState } from "react";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { formatPakistaniPhone, validateAndSanitizeField } from "@/utils/security";
import {
  getApiErrorMessage,
  updateStudentGuardian,
  type StudentRecord,
} from "@/services/admin";
import ChangeGuardianForm from "./ChangeGuardianForm";

interface StudentGuardianTabProps {
  student: StudentRecord;
  onUpdated: (updated: StudentRecord, message: string) => void;
}

const StudentGuardianTab: React.FC<StudentGuardianTabProps> = ({
  student,
  onUpdated,
}) => {
  const [mode, setMode] = useState<"edit" | "change">("edit");
  const [fullName, setFullName] = useState(student.guardian.fullName);
  const [relationship, setRelationship] = useState(student.guardian.relationship);
  const [contactNumber, setContactNumber] = useState(
    student.guardian.contactNumber
      ? formatPakistaniPhone(student.guardian.contactNumber)
      : "",
  );
  const [occupation, setOccupation] = useState(student.guardian.occupation ?? "");
  const [address, setAddress] = useState(student.guardian.address ?? "");
  const [error, setError] = useState<string | null>(null);
  const [siblingNote, setSiblingNote] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSiblingNote(null);

    const nCheck = validateAndSanitizeField(fullName, { preset: "personName", required: true, minLength: 2, maxLength: 150, label: "Guardian Name" });
    if (!nCheck.valid) return setError(nCheck.error ?? "Invalid guardian name.");
    const rCheck = validateAndSanitizeField(relationship, { preset: "plainText", required: true, minLength: 1, maxLength: 50, label: "Relationship" });
    if (!rCheck.valid) return setError(rCheck.error ?? "Invalid relationship.");
    const pCheck = validateAndSanitizeField(contactNumber, { preset: "pkPhone", required: true, label: "Phone" });
    if (!pCheck.valid) return setError(pCheck.error ?? "Invalid phone.");

    let cleanOccupation: string | null = null;
    if (occupation.trim()) {
      const o = validateAndSanitizeField(occupation, { preset: "plainText", maxLength: 100, label: "Occupation" });
      if (!o.valid) return setError(o.error ?? "Invalid occupation.");
      cleanOccupation = String(o.sanitized);
    }
    let cleanAddress: string | null = null;
    if (address.trim()) {
      const a = validateAndSanitizeField(address, { preset: "multilineText", maxLength: 500, label: "Address" });
      if (!a.valid) return setError(a.error ?? "Invalid address.");
      cleanAddress = String(a.sanitized);
    }

    const payload = {
      fullName: String(nCheck.sanitized),
      relationship: String(rCheck.sanitized),
      contactNumber: String(pCheck.sanitized),
      occupation: cleanOccupation,
      address: cleanAddress,
    };

    setIsSaving(true);
    try {
      const res = await updateStudentGuardian(student.id, payload);
      if (res.otherStudentsAffected > 0) {
        setSiblingNote(`${res.otherStudentsAffected} linked sibling(s) also updated.`);
      }
      onUpdated(res.student, res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to update guardian."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-800/40">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Linked Guardian</p>
          <p className="font-mono text-sm font-semibold text-gray-800 dark:text-white/90">
            {student.guardian.cnic} ({student.guardian.fullName})
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={mode === "edit" ? "primary" : "outline"} onClick={() => { setMode("edit"); setError(null); }} className="py-1.5! px-3! text-xs!">
            Edit Guardian
          </Button>
          <Button type="button" size="sm" variant={mode === "change" ? "primary" : "outline"} onClick={() => { setMode("change"); setError(null); }} className="py-1.5! px-3! text-xs!">
            Link Different
          </Button>
        </div>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}
      {siblingNote && <Alert variant="warning" title="Shared Guardian" message={siblingNote} />}

      {mode === "edit" ? (
        <form onSubmit={handleEdit} noValidate className="space-y-4">
          <Alert variant="info" title="Shared Record" message="Changes apply to all siblings linked to this CNIC." />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SecureInput label="Guardian Name" preset="personName" required minLength={2} maxLength={150} value={fullName} onValueChange={setFullName} disabled={isSaving} />
            <SecureInput label="Relationship" preset="plainText" required minLength={1} maxLength={50} value={relationship} onValueChange={setRelationship} disabled={isSaving} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SecureInput label="Phone" preset="pkPhone" required value={contactNumber} onValueChange={setContactNumber} placeholder="0300-1234567" disabled={isSaving} />
            <SecureInput label="Occupation (Optional)" preset="plainText" maxLength={100} value={occupation} onValueChange={setOccupation} placeholder="e.g. Business" disabled={isSaving} />
          </div>

          <SecureTextArea label="Address (Optional)" maxLength={500} rows={2} value={address} onValueChange={setAddress} placeholder="Residential address..." disabled={isSaving} />

          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Guardian"}
            </Button>
          </div>
        </form>
      ) : (
        <ChangeGuardianForm
          studentId={student.id}
          onChanged={(updated, msg) => {
            onUpdated(updated, msg);
            setMode("edit");
          }}
        />
      )}
    </div>
  );
};

export default StudentGuardianTab;
