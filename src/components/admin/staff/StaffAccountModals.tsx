import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { FormSelect, ModalFooter } from "@/components/admin/common";
import {
  STAFF_STATUSES,
  changeStaffStatus,
  createStaffAccount,
  getApiErrorMessage,
  type CreatedAccountSummary,
  type StaffMember,
  type StaffStatus,
} from "@/services/admin";

const STATUS_OPTIONS = STAFF_STATUSES.map((st) => ({ value: st, label: st }));

interface StaffStatusModalProps {
  staff: StaffMember | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export const StaffStatusModal: React.FC<StaffStatusModalProps> = ({
  staff,
  onClose,
  onSaved,
}) => {
  const staffKey = staff ? `${staff.id}-${staff.status}` : "closed";
  const [prevStaffKey, setPrevStaffKey] = useState(staffKey);
  const [status, setStatus] = useState<StaffStatus>(staff?.status ?? "Active");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (staffKey !== prevStaffKey) {
    setPrevStaffKey(staffKey);
    setStatus(staff?.status ?? "Active");
    setError(null);
  }

  if (!staff) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const res = await changeStaffStatus(staff.id, status);
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to update status."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} className="max-w-md p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Update Staff Status
        </h4>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {staff.fullName} (non-Active status disables portal login)
        </p>

        {error && <Alert variant="error" title="Error" message={error} />}

        <FormSelect
          label="Employment Status"
          value={status}
          onChange={(v) => setStatus(v as StaffStatus)}
          options={STATUS_OPTIONS}
          disabled={isSaving}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Update Status"
          loadingLabel="Updating..."
          isLoading={isSaving}
        />
      </form>
    </Modal>
  );
};

interface StaffCreateLoginModalProps {
  staff: StaffMember | null;
  onClose: () => void;
  onCreated: (
    message: string,
    fullName: string,
    account: CreatedAccountSummary,
  ) => void;
}

export const StaffCreateLoginModal: React.FC<StaffCreateLoginModalProps> = ({
  staff,
  onClose,
  onCreated,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!staff) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailCheck = validateAndSanitizeField(email, {
      preset: "email",
      required: true,
      label: "Login Email",
    });
    if (!emailCheck.valid) {
      setError(emailCheck.error ?? "Enter a valid email.");
      return;
    }

    const pwCheck = validateAndSanitizeField(password, {
      preset: "password",
      required: true,
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/,
      patternMessage:
        "Login Password must be at least 8 characters with uppercase, lowercase, and a number.",
      label: "Login Password",
    });
    if (!pwCheck.valid) {
      setError(pwCheck.error ?? "Enter a valid password.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await createStaffAccount(staff.id, {
        email: String(emailCheck.sanitized).toLowerCase(),
        password: String(pwCheck.sanitized),
      });
      onClose();
      onCreated(res.message, staff.fullName, res.account);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to create login."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} className="max-w-md p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Create Portal Login
        </h4>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Teacher: {staff.fullName}
        </p>

        {error && <Alert variant="error" title="Error" message={error} />}

        <SecureInput
          label="Login Email"
          preset="email"
          required
          value={email}
          onValueChange={(v) => {
            setEmail(v);
            if (error) setError(null);
          }}
          placeholder="teacher@madrassa.edu.pk"
          disabled={isSaving}
        />

        <SecureInput
          label="Login Password"
          preset="password"
          required
          value={password}
          onValueChange={(v) => {
            setPassword(v);
            if (error) setError(null);
          }}
          hint="Min 8 chars with uppercase, lowercase, and a number"
          placeholder="Enter initial password"
          disabled={isSaving}
        />

        <ModalFooter
          onCancel={onClose}
          submitLabel="Create Login"
          loadingLabel="Creating..."
          isLoading={isSaving}
        />
      </form>
    </Modal>
  );
};
