import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import {
  FormDateInput,
  FormSelect,
  ModalFooter,
} from "@/components/admin/common";
import {
  generateClassSessions,
  getApiErrorMessage,
  type AcademicSession,
  type Darja,
} from "@/services/admin";

interface GenerateSessionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: AcademicSession[];
  darjas: Darja[];
  onGenerated: (message: string) => void;
}

const GenerateSessionsModal: React.FC<GenerateSessionsModalProps> = ({
  isOpen,
  onClose,
  sessions,
  darjas,
  onGenerated,
}) => {
  const activeSession = sessions.find((s) => s.status === "Active");

  const [fromDate, setFromDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [toDate, setToDate] = useState(() =>
    new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10),
  );
  const [darjaId, setDarjaId] = useState("");
  const [sessionId, setSessionId] = useState(
    activeSession ? String(activeSession.id) : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fromDate || !toDate) return setError("Select both start and end dates.");
    if (toDate < fromDate) return setError("End date cannot be before start date.");

    const days =
      (Date.parse(`${toDate}T00:00:00Z`) - Date.parse(`${fromDate}T00:00:00Z`)) /
        86400000 +
      1;
    if (days > 62) return setError("Generate at most 62 days at a time.");

    setIsGenerating(true);
    try {
      const res = await generateClassSessions({
        fromDate,
        toDate,
        darjaId: darjaId ? Number(darjaId) : undefined,
        sessionId: sessionId ? Number(sessionId) : undefined,
      });
      onClose();
      onGenerated(res.message);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to generate class sessions."));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Generate Dated Classes
        </h4>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Creates class sessions from active weekly timetable slots (up to 62 days).
        </p>

        {error && (
          <div className="mt-4">
            <Alert variant="error" title="Error" message={error} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormDateInput label="From Date" required value={fromDate} onChange={setFromDate} disabled={isGenerating} />
            <FormDateInput label="To Date" required value={toDate} onChange={setToDate} disabled={isGenerating} />
          </div>

          <FormSelect
            label="Darja (Optional)"
            value={darjaId}
            onChange={setDarjaId}
            options={darjas.map((d) => ({ value: String(d.id), label: `${d.name} (${d.departmentName})` }))}
            emptyOptionLabel="All Darjas"
            disabled={isGenerating}
          />

          <FormSelect
            label="Academic Session"
            value={sessionId}
            onChange={setSessionId}
            options={sessions.map((s) => ({ value: String(s.id), label: `${s.name} (${s.status})` }))}
            emptyOptionLabel="Active Session"
            disabled={isGenerating}
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel="Generate Classes"
          loadingLabel="Generating..."
          isLoading={isGenerating}
        />
      </form>
    </Modal>
  );
};

export default GenerateSessionsModal;
