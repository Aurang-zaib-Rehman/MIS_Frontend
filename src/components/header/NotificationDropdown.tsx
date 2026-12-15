import { useState } from "react";
import { Link } from "react-router";
import { BellAltIcon } from "@/icons";
import { useAuth } from "@/hooks/useAuth";
import { Dropdown } from "../ui/dropdown/Dropdown";

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser } = useAuth();

  const announcementsPath =
    currentUser?.role === "ADMIN"
      ? "/admin/announcements"
      : currentUser?.role === "TEACHER"
        ? "/teacher/announcements"
        : currentUser?.role === "STUDENT"
          ? "/student/announcements"
          : null;

  const toggleDropdown = () => setIsOpen((prev) => !prev);
  const closeDropdown = () => setIsOpen(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Announcements and notifications"
        className="dropdown-toggle relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
        onClick={toggleDropdown}
      >
        <BellAltIcon className="h-5 w-5" />
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute -inset-s-13.5 mt-4.25 flex w-80 flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-theme-lg sm:w-88 xl:inset-s-auto xl:inset-e-0 dark:border-gray-800 dark:bg-gray-dark"
      >
        <div className="mb-3 flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
          <h5 className="text-base font-semibold text-gray-800 dark:text-gray-200">
            Announcements
          </h5>
          <button
            type="button"
            onClick={closeDropdown}
            className="text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Close
          </button>
        </div>

        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            <BellAltIcon className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            Institutional Notices
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            View the latest announcements published for your portal.
          </p>
        </div>

        {announcementsPath && (
          <Link
            to={announcementsPath}
            onClick={closeDropdown}
            className="mt-2 block rounded-lg border border-gray-300 bg-white px-4 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            View All Announcements
          </Link>
        )}
      </Dropdown>
    </div>
  );
}
