import React, { useCallback, useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import SubjectAssignmentsTab from "@/components/admin/timetable/SubjectAssignmentsTab";
import WeeklyTimetableTab from "@/components/admin/timetable/WeeklyTimetableTab";
import ClassSessionsTab from "@/components/admin/timetable/ClassSessionsTab";
import {
  getApiErrorMessage,
  listCourses,
  listDarjas,
  listRooms,
  listSessions,
  listStaff,
  type AcademicSession,
  type Course,
  type Darja,
  type Room,
  type StaffMember,
} from "@/services/admin";

type TimetableTabKey = "assignments" | "timetable" | "sessions";

const TABS: TabOption<TimetableTabKey>[] = [
  { key: "assignments", label: "Subject Assignments" },
  { key: "timetable", label: "Weekly Timetable" },
  { key: "sessions", label: "Dated Class Sessions" },
];

const TimetableManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TimetableTabKey>("assignments");
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<StaffMember[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      listSessions(),
      listDarjas(),
      listCourses({ status: "Active" }),
      listStaff({ limit: 100 }),
      listRooms(),
    ])
      .then(([sess, dj, crs, staffRes, rms]) => {
        if (active) {
          setSessions(sess);
          setDarjas(dj);
          setCourses(crs);
          setTeachers(staffRes.data);
          setRooms(rms);
        }
      })
      .catch((err: unknown) => {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load reference data."));
      });
    return () => { active = false; };
  }, []);

  const handleSuccess = useCallback((msg: string) => {
    setPageError(null);
    setPageSuccess(msg);
  }, []);

  const handleError = useCallback((msg: string) => {
    setPageSuccess(null);
    setPageError(msg);
  }, []);

  return (
    <div>
      <PageMeta title="Timetable & Sessions | Madrassa MIS" description="Manage assignments, timetable, and classes." />
      <PageBreadcrumb pageTitle="Timetable & Class Sessions" />

      <div className="space-y-6">
        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Scheduling & Class Sessions" desc="Assign teachers, build timetables, and generate classes.">
          <TabSwitch
            tabs={TABS}
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setPageSuccess(null);
              setPageError(null);
            }}
            ariaLabel="Timetable sections"
          />

          {activeTab === "assignments" && (
            <SubjectAssignmentsTab
              sessions={sessions}
              darjas={darjas}
              courses={courses}
              teachers={teachers}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeTab === "timetable" && (
            <WeeklyTimetableTab
              sessions={sessions}
              darjas={darjas}
              courses={courses}
              teachers={teachers}
              rooms={rooms}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}

          {activeTab === "sessions" && (
            <ClassSessionsTab
              sessions={sessions}
              darjas={darjas}
              teachers={teachers}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}
        </ComponentCard>
      </div>
    </div>
  );
};

export default TimetableManagementPage;
