import React, { useMemo } from "react";
import Badge from "@/components/ui/badge/Badge";
import type { Course } from "@/services/admin";

interface DarjaCoursesPreviewProps {
  darjaId: number;
  darjaName?: string;
  sessionName?: string;
  courses: Course[];
  mode: "admission" | "enrollment";
}

const DarjaCoursesPreview: React.FC<DarjaCoursesPreviewProps> = ({
  darjaId,
  darjaName,
  sessionName,
  courses,
  mode,
}) => {
  const activeCourses = useMemo(
    () =>
      courses
        .filter((c) => c.darjaId === darjaId && c.status === "Active")
        .sort((a, b) => a.subjectTitle.localeCompare(b.subjectTitle)),
    [courses, darjaId],
  );

  const count = activeCourses.length;
  const noun = count === 1 ? "course" : "courses";

  const heading =
    mode === "admission"
      ? count > 0
        ? `${count} active ${noun} in this Darja will be auto-assigned`
        : "No active courses found in this Darja yet"
      : `${darjaName ?? "Current Darja"}${sessionName ? ` (${sessionName})` : ""}: ${count} assigned ${noun}`;

  return (
    <div className="rounded-lg border border-brand-200/70 bg-brand-50/40 px-3.5 py-2.5 dark:border-brand-500/20 dark:bg-brand-500/10">
      <p className="text-xs font-medium text-brand-700 dark:text-brand-300">
        {heading}
      </p>
      {count > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {activeCourses.map((course) => (
            <Badge key={course.id} size="sm" color="info">
              {course.subjectTitle}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Add subjects under Academics to assign them to students in this Darja.
        </p>
      )}
    </div>
  );
};

export default DarjaCoursesPreview;
