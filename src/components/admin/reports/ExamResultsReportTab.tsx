import React, { useEffect, useMemo, useState } from "react";
import { FileIcon, ShootingStarIcon } from "@/icons";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  FormSelect,
  PrintableReportLayout,
  type AdminTableColumn,
  type ReportMetadataItem,
} from "@/components/admin/common";
import {
  downloadReportCsv,
  formatDisplayDate,
  getApiErrorMessage,
  getExamResultsReport,
  listExams,
  type ExamRecord,
  type ExamResultsReport,
  type ExamResultsReportRow,
} from "@/services/admin";
import StudentResultCardModal from "./StudentResultCardModal";

const ExamResultsReportTab: React.FC = () => {
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [report, setReport] = useState<ExamResultsReport | null>(null);
  const [isLoadingExams, setIsLoadingExams] = useState(false);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cardStudent, setCardStudent] = useState<ExamResultsReportRow | null>(null);

  useEffect(() => {
    let active = true;
    const loadExams = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoadingExams(true);
      try {
        const res = await listExams({ limit: 100 });
        if (!active) return;
        setExams(res.data);
        if (res.data[0]) setSelectedExamId(String(res.data[0].id));
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load exams."));
      } finally {
        if (active) setIsLoadingExams(false);
      }
    };
    void loadExams();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedExamId) return;
    let active = true;
    const loadReport = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoadingReport(true);
      setErrorMsg(null);
      try {
        const data = await getExamResultsReport(Number(selectedExamId));
        if (active) setReport(data);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load exam results sheet."));
      } finally {
        if (active) setIsLoadingReport(false);
      }
    };
    void loadReport();
    return () => {
      active = false;
    };
  }, [selectedExamId]);

  const handleExportCsv = async () => {
    if (!selectedExamId) return;
    setIsExporting(true);
    setErrorMsg(null);
    try {
      await downloadReportCsv(
        "/api/reports/results",
        { examId: Number(selectedExamId) },
        `exam-results-${selectedExamId}.csv`,
      );
    } catch (err: unknown) {
      setErrorMsg(getApiErrorMessage(err, "Failed to export results CSV."));
    } finally {
      setIsExporting(false);
    }
  };

  const metadata = useMemo<ReportMetadataItem[]>(() => {
    if (!report) return [];
    return [
      { label: "Exam", value: `${report.report.exam.title} (${report.report.exam.type})` },
      { label: "Darja", value: report.report.exam.darja },
      { label: "Session", value: report.report.exam.session },
      { label: "Generated", value: formatDisplayDate(report.report.generatedAt) },
    ];
  }, [report]);

  const subjectNames = useMemo<string[]>(() => {
    const explicit = report?.report.exam.subjectTitles;
    if (Array.isArray(explicit) && explicit.length > 0) {
      return explicit;
    }
    const titles = new Set<string>();
    for (const row of report?.data ?? []) {
      for (const sub of row.subjects ?? []) {
        if (sub.subject) titles.add(sub.subject);
      }
    }
    return Array.from(titles).sort((a, b) => a.localeCompare(b));
  }, [report]);

  const columns = useMemo<AdminTableColumn<ExamResultsReportRow>[]>(() => {
    const base: AdminTableColumn<ExamResultsReportRow>[] = [
      {
        key: "position",
        header: "Pos.",
        render: (row) => (
          <span className="text-sm font-semibold text-gray-800 dark:text-white/90">
            {row.position ? `#${row.position}` : "-"}
          </span>
        ),
      },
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
    ];

    const subjectCols: AdminTableColumn<ExamResultsReportRow>[] = subjectNames.map(
      (subjectTitle, idx) => ({
        key: `sub-${idx}`,
        header: subjectTitle,
        render: (row) => {
          const item = row.subjects.find((s) => s.subject === subjectTitle);
          if (!item || item.marksObtained === null) {
            return <span className="text-xs text-gray-400">-</span>;
          }
          return (
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {item.marksObtained}/{item.totalMarks}
            </span>
          );
        },
      }),
    );

    const trailing: AdminTableColumn<ExamResultsReportRow>[] = [
      {
        key: "total",
        header: "Total",
        render: (row) => (
          <span className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.totalObtained}/{row.totalMarks}
          </span>
        ),
      },
      {
        key: "percentage",
        header: "%",
        render: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {row.percentage !== null ? `${row.percentage}%` : "-"}
          </span>
        ),
      },
      {
        key: "result",
        header: "Result",
        render: (row) => (
          <Badge
            color={row.result === "Pass" ? "success" : row.result === "Fail" ? "error" : "warning"}
            size="sm"
          >
            {row.result}
          </Badge>
        ),
      },
      {
        key: "card",
        header: "Card",
        align: "end",
        className: "print:hidden",
        headerClassName: "print:hidden",
        render: (row) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            startIcon={<FileIcon className="h-3.5 w-3.5" />}
            onClick={() => setCardStudent(row)}
          >
            Result Card
          </Button>
        ),
      },
    ];

    return [...base, ...subjectCols, ...trailing];
  }, [subjectNames]);

  return (
    <>
      <div className="space-y-5">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] print:hidden">
          <div className="w-full sm:max-w-md">
            <FormSelect
              label="Select Examination"
              value={selectedExamId}
              onChange={setSelectedExamId}
              disabled={isLoadingExams}
              options={exams.map((e) => ({
                value: String(e.id),
                label: `${e.title} (${e.darja.name})`,
              }))}
              emptyOptionLabel={exams.length ? "Select exam" : "No exams found"}
            />
          </div>
        </div>

        <PrintableReportLayout
          title={report?.report.title ?? "Examination Results Sheet"}
          subtitle="Published subject-wise marks, totals, percentages, and merit positions."
          metadata={metadata}
          onExportCsv={selectedExamId ? handleExportCsv : undefined}
          isExportingCsv={isExporting}
        >
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Students</p>
              <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-white/90">
                {report?.summary.students ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Passed</p>
              <p className="mt-1 text-xl font-semibold text-success-600 dark:text-success-400">
                {report?.summary.passed ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Failed</p>
              <p className="mt-1 text-xl font-semibold text-error-600 dark:text-error-400">
                {report?.summary.failed ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">Incomplete</p>
              <p className="mt-1 text-xl font-semibold text-warning-600 dark:text-warning-400">
                {report?.summary.incomplete ?? 0}
              </p>
            </div>
          </div>

          <AdminDataTable
            columns={columns}
            rows={selectedExamId ? (report?.data ?? []) : []}
            rowKey={(r) => r.studentId}
            isLoading={isLoadingExams || isLoadingReport}
            loadingText="Generating exam results sheet..."
            emptyIcon={<ShootingStarIcon className="h-7 w-7 text-gray-400" />}
            emptyTitle="No published results found"
            emptyDescription="Select an exam with published marks to generate the result sheet."
          />
        </PrintableReportLayout>
      </div>

      <StudentResultCardModal
        student={cardStudent}
        examInfo={report?.report.exam ?? null}
        onClose={() => setCardStudent(null)}
      />
    </>
  );
};

export default ExamResultsReportTab;
