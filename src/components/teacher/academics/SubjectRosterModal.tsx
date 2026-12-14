import React, { useEffect } from "react";
import { DocsIcon, MultiUserIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  AdminDataTable,
  ApiErrorAlert,
  PrintableReportLayout,
  type AdminTableColumn,
  type ReportMetadataItem,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import {
  getTeacherSubjectStudents,
  type TeacherAssignedSubject,
  type TeacherSubjectStudentRow,
} from "@/services/teacher";

interface SubjectRosterModalProps {
  subject: TeacherAssignedSubject | null;
  onClose: () => void;
}

const SubjectRosterModal: React.FC<SubjectRosterModalProps> = ({ subject, onClose }) => {
  const courseId = subject?.subject.id ?? null;

  const { data, loading, error, reload } = useAsyncQuery(
    async () => {
      if (!courseId) return null;
      return getTeacherSubjectStudents(courseId);
    },
    [courseId],
  );

  useEffect(() => {
    return () => {
      document.body.classList.remove("print-modal-only");
    };
  }, []);

  const handleClose = () => {
    document.body.classList.remove("print-modal-only");
    onClose();
  };

  const handlePrint = () => {
    document.body.classList.add("print-modal-only");
    window.addEventListener(
      "afterprint",
      () => document.body.classList.remove("print-modal-only"),
      { once: true },
    );
    window.print();
  };

  if (!subject) return null;

  const activeData = !loading && !error ? data : null;

  const metadata: ReportMetadataItem[] = activeData
    ? [
        { label: "Session", value: activeData.session.name },
        { label: "Darja", value: activeData.darja.name },
        { label: "Subject", value: activeData.subject.title },
        { label: "Students", value: String(activeData.data.length) },
      ]
    : [];

  const columns: AdminTableColumn<TeacherSubjectStudentRow>[] = [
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
      key: "contact",
      header: "Contact",
      render: (row) => (
        <span className="text-xs text-gray-600 dark:text-gray-300">
          {row.contactNumber ?? "-"}
        </span>
      ),
    },
    {
      key: "classes",
      header: "Held",
      render: (row) => <span className="text-sm">{row.attendance.totalClasses}</span>,
    },
    {
      key: "counts",
      header: "P / L / A / Lv",
      render: (row) => (
        <span className="text-xs text-gray-700 dark:text-gray-300">
          {row.attendance.present} / {row.attendance.late} / {row.attendance.absent} /{" "}
          {row.attendance.leave}
        </span>
      ),
    },
    {
      key: "percent",
      header: "Attendance %",
      align: "end",
      render: (row) => {
        const pct = row.attendance.percentage;
        if (pct === null) return <span className="text-xs text-gray-400">-</span>;
        return (
          <Badge color={pct >= 75 ? "success" : pct >= 50 ? "warning" : "error"} size="sm">
            {pct}%
          </Badge>
        );
      },
    },
  ];

  return (
    <Modal
      isOpen={Boolean(subject)}
      onClose={handleClose}
      className="max-w-4xl p-6 sm:p-8"
      showCloseButton={false}
    >
      <div className="printable-modal-sheet max-h-[85vh] overflow-y-auto print:max-h-none print:overflow-visible">
        <ApiErrorAlert error={error} title="Unable to load roster" onRetry={reload} />

        <PrintableReportLayout
          title={`Subject Roster: ${subject.subject.title}`}
          subtitle="Enrolled students and subject attendance summary."
          metadata={metadata}
          showPrintButton={false}
          extraActions={
            <>
              <Button
                type="button"
                size="sm"
                startIcon={<DocsIcon className="h-4 w-4" />}
                onClick={handlePrint}
                disabled={!activeData}
              >
                Print Roster
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleClose}>
                Close
              </Button>
            </>
          }
        >
          <div className="mt-4">
            <AdminDataTable
              columns={columns}
              rows={activeData?.data ?? []}
              rowKey={(row) => row.studentId}
              isLoading={loading}
              loadingText="Loading student roster..."
              emptyIcon={<MultiUserIcon className="h-7 w-7 text-gray-400" />}
              emptyTitle="No students enrolled"
              emptyDescription="No active students are currently enrolled in this Darja."
            />
          </div>
        </PrintableReportLayout>
      </div>
    </Modal>
  );
};

export default SubjectRosterModal;
