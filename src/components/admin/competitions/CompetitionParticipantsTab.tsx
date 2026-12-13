import React, { useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { SecureInput, SecureTextArea } from "@/components/security";
import { FormSelect } from "@/components/admin/common";
import {
  addParticipants,
  getApiErrorMessage,
  withdrawParticipant,
  type CompetitionDetail,
  type CompetitionParticipant,
  type StudentRecord,
} from "@/services/admin";

interface CompetitionParticipantsTabProps {
  detail: CompetitionDetail;
  students: StudentRecord[];
  onRefresh: () => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

const CompetitionParticipantsTab: React.FC<CompetitionParticipantsTabProps> = ({
  detail,
  students,
  onRefresh,
  onSuccess,
  onError,
}) => {
  const [studentId, setStudentId] = useState("");
  const [groupName, setGroupName] = useState("");
  const [withdrawing, setWithdrawing] = useState<CompetitionParticipant | null>(null);
  const [withdrawReason, setWithdrawReason] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const canAdd = detail.status === "Upcoming" || detail.status === "Ongoing";
  const canWithdraw = detail.status !== "Published";
  const existingIds = new Set(detail.participants.map((p) => p.student.id));
  const availableStudents = students.filter((s) => !existingIds.has(s.id));

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      onError("Select a student to register.");
      return;
    }
    setIsBusy(true);
    try {
      const res = await addParticipants(detail.id, {
        studentIds: [Number(studentId)],
        groupName: groupName.trim() || null,
      });
      setStudentId("");
      setGroupName("");
      onSuccess(res.message);
      onRefresh();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to register participant."));
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawing) return;
    if (withdrawReason.trim().length < 5) {
      onError("Withdrawal reason must be at least 5 characters.");
      return;
    }
    setIsBusy(true);
    try {
      const res = await withdrawParticipant(detail.id, withdrawing.id, withdrawReason.trim());
      setWithdrawing(null);
      setWithdrawReason("");
      onSuccess(res.message);
      onRefresh();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to withdraw participant."));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {canAdd && (
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <FormSelect
              ariaLabel="Select student"
              value={studentId}
              onChange={setStudentId}
              options={availableStudents.map((s) => ({
                value: String(s.id),
                label: `${s.fullName} (${s.admissionNo})`,
              }))}
              emptyOptionLabel="Select active student"
            />
          </div>
          <SecureInput
            preset="plainText"
            maxLength={50}
            value={groupName}
            onValueChange={setGroupName}
            placeholder="Group (optional)"
          />
          <Button type="submit" size="sm" disabled={isBusy || availableStudents.length === 0}>
            Add Student
          </Button>
        </form>
      )}

      {withdrawing && (
        <form
          onSubmit={handleConfirmWithdraw}
          className="rounded-xl border border-warning-200 bg-warning-50/50 p-4 dark:border-warning-500/30 dark:bg-warning-500/10"
        >
          <SecureTextArea
            label={`Withdrawal Reason for ${withdrawing.student.fullName}`}
            required
            rows={2}
            maxLength={300}
            value={withdrawReason}
            onValueChange={setWithdrawReason}
          />
          <div className="mt-3 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setWithdrawing(null);
                setWithdrawReason("");
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isBusy}>
              Confirm Withdraw
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
        {detail.participants.length === 0 ? (
          <p className="p-4 text-center text-sm text-gray-500">No students registered yet.</p>
        ) : (
          detail.participants.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
              <div>
                <p className="font-medium text-gray-800 dark:text-white/90">
                  {p.student.fullName}{" "}
                  <span className="text-xs font-normal text-gray-500">
                    ({p.student.admissionNo})
                  </span>
                </p>
                {p.groupName && <p className="text-xs text-gray-500">Group: {p.groupName}</p>}
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  color={p.status === "Withdrawn" ? "error" : p.status === "Published" ? "success" : "info"}
                  size="sm"
                >
                  {p.status}
                </Badge>
                {canWithdraw && p.status !== "Withdrawn" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setWithdrawing(p);
                      setWithdrawReason("");
                    }}
                  >
                    Withdraw
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CompetitionParticipantsTab;
