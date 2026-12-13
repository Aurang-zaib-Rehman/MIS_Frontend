import React, { useEffect, useMemo, useState } from "react";
import { PieChartIcon } from "@/icons";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import {
  AdminDataTable,
  FormDateInput,
  FormSelect,
  PrintableReportLayout,
  type AdminTableColumn,
  type ReportMetadataItem,
} from "@/components/admin/common";
import {
  downloadReportCsv,
  formatDisplayDate,
  getApiErrorMessage,
  getStudentAttendanceReport,
  listCourses,
  type Course,
  type Darja,
  type StudentAttendanceReport,
  type StudentAttendanceReportRow,
} from "@/services/admin";

interface AttendanceReportTabProps {
  darjas: Darja[];
}

function defaultDateRange() {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  return { from, to };
}

const AttendanceReportTab: React.FC<AttendanceReportTabProps> = ({ darjas }) => {
  const [range] = useState(defaultDateRange);
  const [fromDate, setFromDate] = useState(range.from);
  const [toDate, setToDate] = useState(range.to);
  const [darjaId, setDarjaId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);

  const [report, setReport] = useState<StudentAttendanceReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadCourses = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const list = await listCourses({
          darjaId: darjaId ? Number(darjaId) : undefined,
          status: "Active",
        });
        if (!active) return;
        setCourses(list);
        setCourseId((prev) => (list.some((c) => String(c.id) === prev) ? prev : ""));
      } catch {
        if (active) setCourses([]);
      }
    };
    void loadCourses();
    return () => {
      active = false;
    };
  }, [darjaId]);

  useEffect(() => {
    if (fromDate && toDate && toDate < fromDate) return;
    let active = true;
    const loadReport = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getStudentAttendanceReport({
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          darjaId: darjaId ? Number(darjaId) : undefined,
          courseId: courseId ? Number(courseId) : undefined,
        });
        if (active) setReport(data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load attendance report."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void loadReport();
    return () => {
      active = false;
    };
  }, [fromDate, toDate, darjaId, courseId]);

  const handleExportCsv = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const filename = `student-attendance-${fromDate || "from"}-to-${toDate || "to"}.csv`;
      await downloadReportCsv(
        "/api/reports/student-attendance",
        {
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          darjaId: darjaId ? Number(darjaId) : undefined,
          courseId: courseId ? Number(courseId) : undefined,
        },
        filename,
      );
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to export attendance CSV."));
    } finally {
      setIsExporting(false);
    }
  };

  const metadata = useMemo<ReportMetadataItem[]>(() => {
    const items: ReportMetadataItem[] = [
      {
        label: "Period",
        value: `${formatDisplayDate(report?.report.fromDate ?? fromDate)} to ${formatDisplayDate(report?.report.toDate ?? toDate)}`,
      },
    ];
    const darja = darjas.find((d) => String(d.id) === darjaId);
    if (darja) items.push({ label: "Darja", value: darja.name });
    const course = courses.find((c) => String(c.id) === courseId);
    if (course) items.push({ label: "Subject", value: course.subjectTitle });
    if (report?.report.generatedAt) {
      items.push({ label: "Generated", value: formatDisplayDate(report.report.generatedAt) });
    }
    return items;
  }, [report, fromDate, toDate, darjas, darjaId, courses, courseId]);

  const columns: AdminTableColumn<StudentAttendanceReportRow>[] = [
    {
      key: "student",
      header: "Student",
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{row.fullName}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.admissionNo}</p>
        </div>
      ),
    },
    {
      key: "totalClasses",
      header: "Classes",
      render: (row) => <span className="text-sm text-gray-700 dark:text-gray-300">{row.totalClasses}</span>,
    },
    {
      key: "present",
      header: "Present",
      render: (row) => <span className="text-sm text-success-600 dark:text-success-400">{row.present}</span>,
    },
    {
      key: "late",
      header: "Late",
      render: (row) => <span className="text-sm text-warning-600 dark:text-warning-400">{row.late}</span>,
    },
    {
      key: "absent",
      header: "Absent",
      render: (row) => <span className="text-sm text-error-600 dark:text-error-400">{row.absent}</span>,
    },
    {
      key: "leave",
      header: "Leave",
      render: (row) => <span className="text-sm text-gray-700 dark:text-gray-300">{row.leave}</span>,
    },
    {
      key: "percent",
      header: "Attendance %",
      align: "end",
      render: (row) => {
        if (row.attendancePercent === null) {
          return <span className="text-xs text-gray-400">-</span>;
        }
        const color =
          row.attendancePercent >= 75
            ? "success"
            : row.attendancePercent >= 60
              ? "warning"
              : "error";
        return (
          <Badge color={color} size="sm">
            {row.attendancePercent}%
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
        <FormDateInput label="From Date" value={fromDate} onChange={setFromDate} />
        <FormDateInput
          label="To Date"
          min={fromDate || undefined}
          value={toDate}
          onChange={setToDate}
        />
        <FormSelect
          label="Darja"
          value={darjaId}
          onChange={setDarjaId}
          options={darjas.map((d) => ({ value: String(d.id), label: d.name }))}
          emptyOptionLabel="All Darjas"
        />
        <FormSelect
          label="Subject"
          value={courseId}
          onChange={setCourseId}
          options={courses.map((c) => ({ value: String(c.id), label: c.subjectTitle }))}
          emptyOptionLabel="All subjects"
        />
      </div>

      <PrintableReportLayout
        title={report?.report.title ?? "Student Attendance Report"}
        subtitle="Summary of recorded class attendance across selected filters."
        metadata={metadata}
        onExportCsv={handleExportCsv}
        isExportingCsv={isExporting}
      >
        <div className="mb-5 grid grid-cols-2 gap-3 sm:max-w-md">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400">Total Students</p>
            <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-white/90">
              {report?.summary.students ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-xs text-gray-500 dark:text-gray-400">Overall Attendance</p>
            <p className="mt-1 text-xl font-semibold text-brand-600 dark:text-brand-400">
              {report?.summary.overallAttendancePercent !== null &&
              report?.summary.overallAttendancePercent !== undefined
                ? `${report.summary.overallAttendancePercent}%`
                : "-"}
            </p>
          </div>
        </div>

        <AdminDataTable
          columns={columns}
          rows={report?.data ?? []}
          rowKey={(r) => r.studentId}
          isLoading={isLoading}
          loadingText="Generating attendance report..."
          emptyIcon={<PieChartIcon className="h-7 w-7 text-gray-400" />}
          emptyTitle="No attendance records found"
          emptyDescription="Adjust the date range, Darja, or subject filter."
        />
      </PrintableReportLayout>
    </div>
  );
};

export default AttendanceReportTab;
