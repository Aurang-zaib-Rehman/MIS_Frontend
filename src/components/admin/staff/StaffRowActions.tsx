import React, { useState } from "react";
import Button from "@/components/ui/button/Button";
import { Dropdown } from "@/components/ui/dropdown/Dropdown";
import { DropdownItem } from "@/components/ui/dropdown/DropdownItem";
import { MoreDotIcon, PencilIcon } from "@/icons";
import type { StaffMember } from "@/services/admin";

interface StaffRowActionsProps {
  staff: StaffMember;
  isBusy: boolean;
  onEdit: () => void;
  onChangeStatus: () => void;
  onCreateLogin: () => void;
  onToggleLogin: () => void;
  onResetPassword: () => void;
}

const ITEM_CLASS =
  "flex w-full rounded-lg px-3 py-2 text-start text-xs font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5";

const StaffRowActions: React.FC<StaffRowActionsProps> = ({
  staff,
  isBusy,
  onEdit,
  onChangeStatus,
  onCreateLogin,
  onToggleLogin,
  onResetPassword,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const acc = staff.account ?? null;

  return (
    <div className="inline-flex items-center justify-end gap-1.5">
      <Button
        size="sm"
        variant="outline"
        startIcon={<PencilIcon className="size-3.5" />}
        onClick={onEdit}
        className="py-1.5! px-2.5! text-xs!"
      >
        Edit
      </Button>

      <div className="relative">
        <button
          type="button"
          aria-label={`More actions for ${staff.fullName}`}
          disabled={isBusy}
          onClick={() => setMenuOpen((o) => !o)}
          className="dropdown-toggle flex size-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-white/5"
        >
          <MoreDotIcon className="size-4" />
        </button>

        <Dropdown
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
          className="w-44 p-1.5"
        >
          <DropdownItem
            baseClassName={ITEM_CLASS}
            onClick={onChangeStatus}
            onItemClick={() => setMenuOpen(false)}
          >
            Change Status
          </DropdownItem>

          {!acc && staff.status === "Active" && (
            <DropdownItem
              baseClassName={ITEM_CLASS}
              onClick={onCreateLogin}
              onItemClick={() => setMenuOpen(false)}
            >
              Create Login
            </DropdownItem>
          )}

          {acc && (
            <>
              <DropdownItem
                baseClassName={ITEM_CLASS}
                onClick={onToggleLogin}
                onItemClick={() => setMenuOpen(false)}
              >
                {acc.isActive ? "Disable Login" : "Enable Login"}
              </DropdownItem>
              <DropdownItem
                baseClassName={ITEM_CLASS}
                onClick={onResetPassword}
                onItemClick={() => setMenuOpen(false)}
              >
                Reset Password
              </DropdownItem>
            </>
          )}
        </Dropdown>
      </div>
    </div>
  );
};

export default StaffRowActions;
