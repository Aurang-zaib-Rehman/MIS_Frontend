import React, { useState } from "react";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput, SecureTextArea } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import {
  changeStudentGuardian,
  getApiErrorMessage,
  type StudentRecord,
} from "@/services/admin";

interface ChangeGuardianFormProps {
  studentId: number;
  onChanged: (updated: StudentRecord, message: string) => void;
}

const ChangeGuardianForm: React.FC<ChangeGuardianFormProps> = ({
  studentId,
  onChanged,
}) => {
  const [cnic, setCnic] = useState("");
  const [fullName, setFullName] = useState("");
  const [relationship, setRelationship] = useState("Father");
  const [contact, setContact] = useState("");
  const [occupation, setOccupation] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cCheck = validateAndSanitizeField(cnic, { preset: "cnic", required: true, label: "Guardian CNIC" });
    if (!cCheck.valid) return setError(cCheck.error ?? "Invalid CNIC.");
    const nCheck = validateAndSanitizeField(fullName, { preset: "personName", required: true, minLength: 2, maxLength: 150, label: "Guardian Name" });
    if (!nCheck.valid) return setError(nCheck.error ?? "Invalid guardian name.");
    const rCheck = validateAndSanitizeField(relationship, { preset: "plainText", required: true, minLength: 1, maxLength: 50, label: "Relationship" });
    if (!rCheck.valid) return setError(rCheck.error ?? "Invalid relationship.");
    const pCheck = validateAndSanitizeField(contact, { preset: "pkPhone", required: true, label: "Phone" });
    if (!pCheck.valid) return setError(pCheck.error ?? "Invalid phone.");

    let cleanOcc: string | null = null;
    if (occupation.trim()) {
      const o = validateAndSanitizeField(occupation, { preset: "plainText", maxLength: 100, label: "Occupation" });
      if (!o.valid) return setError(o.error ?? "Invalid occupation.");
      cleanOcc = String(o.sanitized);
    }

    let cleanAddr: string | null = null;
    if (address.trim()) {
      const a = validateAndSanitizeField(address, { preset: "multilineText", maxLength: 500, label: "Address" });
      if (!a.valid) return setError(a.error ?? "Invalid address.");
      cleanAddr = String(a.sanitized);
    }

    setIsSaving(true);
    try {
      const res = await changeStudentGuardian(studentId, {
        guardianCnic: String(cCheck.sanitized),
        fullName: String(nCheck.sanitized),
        relationship: String(rCheck.sanitized),
        contactNumber: String(pCheck.sanitized),
        occupation: cleanOcc,
        address: cleanAddr,
      });
      onChanged(res.student, res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to link guardian."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Existing CNICs are reused automatically.
      </p>
      {error && <Alert variant="error" title="Error" message={error} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SecureInput label="Guardian CNIC" preset="cnic" required value={cnic} onValueChange={setCnic} placeholder="17301-1234567-1" disabled={isSaving} />
        <SecureInput label="Guardian Name" preset="personName" required minLength={2} maxLength={150} value={fullName} onValueChange={setFullName} disabled={isSaving} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SecureInput label="Relationship" preset="plainText" required minLength={1} maxLength={50} value={relationship} onValueChange={setRelationship} disabled={isSaving} />
        <SecureInput label="Phone" preset="pkPhone" required value={contact} onValueChange={setContact} placeholder="0300-1234567" disabled={isSaving} />
        <SecureInput label="Occupation (Optional)" preset="plainText" maxLength={100} value={occupation} onValueChange={setOccupation} disabled={isSaving} />
      </div>

      <SecureTextArea label="Address (Optional)" maxLength={500} rows={2} value={address} onValueChange={setAddress} disabled={isSaving} />

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving}>
          {isSaving ? "Linking..." : "Link Guardian"}
        </Button>
      </div>
    </form>
  );
};

export default ChangeGuardianForm;
