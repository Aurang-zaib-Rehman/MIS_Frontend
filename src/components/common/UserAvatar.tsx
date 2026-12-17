import React, { useState } from "react";
import { UserCircleIcon } from "@/icons";
import { cn } from "@/utils";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
};

const ICON_SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-9 w-9",
};

function getInitials(name?: string | null): string {
  if (!name) return "";
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  size = "md",
  className,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = typeof src === "string" ? src.trim() : "";
  const showImage = Boolean(trimmedSrc) && failedSrc !== trimmedSrc;
  const initials = getInitials(name);

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-brand-500/20",
        showImage
          ? "bg-gray-100 dark:bg-gray-800"
          : "bg-brand-50 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={trimmedSrc}
          alt={name || "User profile photo"}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(trimmedSrc)}
        />
      ) : initials ? (
        <span aria-label={name || "User initials"}>{initials}</span>
      ) : (
        <UserCircleIcon
          className={cn(
            "text-brand-600 dark:text-brand-300",
            ICON_SIZE_CLASSES[size],
          )}
        />
      )}
    </span>
  );
};

export default UserAvatar;
