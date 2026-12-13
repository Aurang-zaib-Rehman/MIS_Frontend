import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { CheckLineIcon, CopyIcon, KeyIcon } from "@/icons";

export interface OneTimeCredentialsData {
  title?: string;
  fullName?: string;
  role: string;
  email?: string | null;
  username: string;
  tempPassword: string;
}

interface OneTimeCredentialsModalProps {
  credentials: OneTimeCredentialsData | null;
  onClose: () => void;
}

const OneTimeCredentialsModal: React.FC<OneTimeCredentialsModalProps> = ({
  credentials,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!credentials) return;
    const lines = [
      "Madrassa MIS Login Credentials",
      credentials.fullName ? `Name: ${credentials.fullName}` : null,
      `Role: ${credentials.role}`,
      credentials.email ? `Email: ${credentials.email}` : null,
      `Username: ${credentials.username}`,
      `Temporary Password: ${credentials.tempPassword}`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <Modal
      isOpen={Boolean(credentials)}
      onClose={onClose}
      className="max-w-lg p-6 sm:p-8"
    >
      {credentials && (
        <div className="space-y-5">
          <div className="flex items-start gap-3 pe-8">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <KeyIcon className="size-5" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                {credentials.title ?? "Portal Credentials"}
              </h4>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {credentials.fullName && (
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {credentials.fullName}
                  </span>
                )}
                <Badge size="sm" color="primary">
                  {credentials.role.toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>

          <Alert
            variant="warning"
            title="Shown Once"
            message="Save this password now. It is shown once and must be changed at next login."
          />

          <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/50">
            {credentials.email && (
              <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-2.5 dark:border-gray-700">
                <span className="text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                  Login Email
                </span>
                <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
                  {credentials.email}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-2.5 dark:border-gray-700">
              <span className="text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                Username
              </span>
              <span className="font-mono text-sm text-gray-800 dark:text-gray-200">
                {credentials.username}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                Temporary Password
              </span>
              <span className="rounded-lg border border-brand-200 bg-white px-3 py-1 font-mono text-base font-bold tracking-wider text-brand-700 dark:border-brand-500/30 dark:bg-gray-900 dark:text-brand-300">
                {credentials.tempPassword}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              startIcon={
                copied ? (
                  <CheckLineIcon className="size-4 text-success-600" />
                ) : (
                  <CopyIcon className="size-4" />
                )
              }
              onClick={handleCopy}
            >
              {copied ? "Copied" : "Copy Credentials"}
            </Button>
            <Button type="button" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default OneTimeCredentialsModal;
