import React, { useState } from "react";
import { TrashBinIcon } from "@/icons";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { SecureInput } from "@/components/security";
import { FormSelect } from "@/components/admin/common";
import {
  addCriterion,
  addJudge,
  getApiErrorMessage,
  JUDGE_ROLES,
  removeCriterion,
  removeJudge,
  type CompetitionDetail,
  type JudgeRole,
  type StaffMember,
} from "@/services/admin";

interface CompetitionSetupTabProps {
  detail: CompetitionDetail;
  staffList: StaffMember[];
  onRefresh: () => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

const CompetitionSetupTab: React.FC<CompetitionSetupTabProps> = ({
  detail,
  staffList,
  onRefresh,
  onSuccess,
  onError,
}) => {
  const [criteriaName, setCriteriaName] = useState("");
  const [criteriaMarks, setCriteriaMarks] = useState("");
  const [judgeStaffId, setJudgeStaffId] = useState("");
  const [judgeRole, setJudgeRole] = useState<JudgeRole>("Panel");
  const [isBusy, setIsBusy] = useState(false);

  const canEdit = detail.status === "Upcoming";
  const assignedJudgeIds = new Set(detail.judges.map((j) => j.staff.id));
  const availableStaff = staffList.filter((s) => !assignedJudgeIds.has(s.id));

  const handleAddCriterion = async (e: React.FormEvent) => {
    e.preventDefault();
    const marks = Number(criteriaMarks);
    if (criteriaName.trim().length < 2 || !Number.isFinite(marks) || marks <= 0) {
      onError("Enter a valid criterion name and positive max marks.");
      return;
    }
    setIsBusy(true);
    try {
      const res = await addCriterion(detail.id, {
        criteriaName: criteriaName.trim(),
        maxMarks: marks,
      });
      setCriteriaName("");
      setCriteriaMarks("");
      onSuccess(res.message);
      onRefresh();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to add criterion."));
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteCriterion = async (cid: number) => {
    setIsBusy(true);
    try {
      const res = await removeCriterion(detail.id, cid);
      onSuccess(res.message);
      onRefresh();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to remove criterion."));
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddJudge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judgeStaffId) {
      onError("Select a staff member to assign as judge.");
      return;
    }
    setIsBusy(true);
    try {
      const res = await addJudge(detail.id, {
        staffId: Number(judgeStaffId),
        role: judgeRole,
      });
      setJudgeStaffId("");
      onSuccess(res.message);
      onRefresh();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to assign judge."));
    } finally {
      setIsBusy(false);
    }
  };

  const handleRemoveJudge = async (jid: number) => {
    setIsBusy(true);
    try {
      const res = await removeJudge(detail.id, jid);
      onSuccess(res.message);
      onRefresh();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err, "Failed to remove judge."));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h5 className="text-sm font-semibold text-gray-800 dark:text-white/90">
            Judging Criteria
          </h5>
          <Badge
            color={detail.criteriaTotal === detail.maxMarks ? "success" : "warning"}
            size="sm"
          >
            Total: {detail.criteriaTotal} / {detail.maxMarks}
          </Badge>
        </div>

        {canEdit && (
          <form onSubmit={handleAddCriterion} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <SecureInput
                preset="plainText"
                maxLength={100}
                value={criteriaName}
                onValueChange={setCriteriaName}
                placeholder="Criterion (e.g. Tajweed, Fluency)"
              />
            </div>
            <SecureInput
              preset="decimal"
              value={criteriaMarks}
              onValueChange={setCriteriaMarks}
              placeholder="Marks"
            />
            <Button type="submit" size="sm" disabled={isBusy}>
              Add Criterion
            </Button>
          </form>
        )}

        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
          {detail.criteria.length === 0 ? (
            <p className="p-4 text-center text-sm text-gray-500">No criteria added yet.</p>
          ) : (
            detail.criteria.map((c) => (
              <div key={c.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="font-medium text-gray-800 dark:text-white/90">
                  {c.criteriaName}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-gray-600 dark:text-gray-400">{c.maxMarks} marks</span>
                  {canEdit && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteCriterion(c.id)}
                      disabled={isBusy}
                    >
                      <TrashBinIcon className="h-3.5 w-3.5 text-error-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="space-y-3">
        <h5 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          Judging Panel ({detail.judges.length})
        </h5>

        {canEdit && (
          <form onSubmit={handleAddJudge} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <FormSelect
                ariaLabel="Select judge"
                value={judgeStaffId}
                onChange={setJudgeStaffId}
                options={availableStaff.map((s) => ({
                  value: String(s.id),
                  label: `${s.fullName} (${s.designation})`,
                }))}
                emptyOptionLabel="Select teacher / staff"
              />
            </div>
            <FormSelect
              ariaLabel="Judge role"
              value={judgeRole}
              onChange={(v) => setJudgeRole(v as JudgeRole)}
              options={JUDGE_ROLES.map((r) => ({ value: r, label: r }))}
            />
            <Button type="submit" size="sm" disabled={isBusy || availableStaff.length === 0}>
              Add Judge
            </Button>
          </form>
        )}

        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
          {detail.judges.length === 0 ? (
            <p className="p-4 text-center text-sm text-gray-500">No judges assigned yet.</p>
          ) : (
            detail.judges.map((j) => (
              <div key={j.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white/90">{j.staff.fullName}</p>
                  <p className="text-xs text-gray-500">{j.staff.designation}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge color={j.role === "Head" ? "primary" : "light"} size="sm">
                    {j.role}
                  </Badge>
                  {canEdit && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveJudge(j.id)}
                      disabled={isBusy}
                    >
                      <TrashBinIcon className="h-3.5 w-3.5 text-error-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CompetitionSetupTab;
