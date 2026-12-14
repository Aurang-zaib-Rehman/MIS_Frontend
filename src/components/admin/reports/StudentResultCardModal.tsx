import React, { useEffect } from "react";
import { DocsIcon } from "@/icons";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatDisplayDate,
  type ExamResultsReport,
  type ExamResultsReportRow,
} from "@/services/admin";

interface StudentResultCardModalProps {
  student: ExamResultsReportRow | null;
  examInfo: ExamResultsReport["report"]["exam"] | null;
  onClose: () => void;
}

const StudentResultCardModal: React.FC<StudentResultCardModalProps> = ({
  student,
  examInfo,
  onClose,
}) => {
  useEffect(() => {
    return () => {
      document.body.classList.remove("print-modal-only");
    };
  }, []);

  const handleClose = () => {
    document.body.classList.remove("print-modal-only");
    onClose();
  };

  const handlePrintCard = () => {
    document.body.classList.add("print-modal-only");
    const cleanup = () => {
      document.body.classList.remove("print-modal-only");
    };
    window.addEventListener("afterprint", cleanup, { once: true });
    window.print();
  };

  if (!student || !examInfo) return null;

  const resultBadgeColor =
    student.result === "Pass"
      ? "success"
      : student.result === "Fail"
        ? "error"
        : "warning";

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={handleClose}
      className="max-w-3xl p-6 sm:p-8"
      showCloseButton={false}
    >
      <div className="printable-modal-sheet">
        <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-gray-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Madrasa Uloom-e-Islamia
            </p>
            <h3 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white/95">
              Official Student Result Card
            </h3>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {examInfo.title} ({examInfo.type}) | {examInfo.session}
            </p>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <Button
              type="button"
              size="sm"
              startIcon={<DocsIcon className="h-4 w-4" />}
              onClick={handlePrintCard}
            >
              Print Result Card
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Close
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm sm:grid-cols-4 dark:border-gray-800 dark:bg-gray-900/50">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Student Name</p>
            <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
              {student.fullName}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Admission No</p>
            <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
              {student.admissionNo}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Darja</p>
            <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
              {examInfo.darja}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Exam Date</p>
            <p className="mt-0.5 font-semibold text-gray-900 dark:text-white/90">
              {formatDisplayDate(examInfo.startDate)}
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <Table>
            <TableHeader className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
              <TableRow>
                <TableCell isHeader className="px-4 py-2.5 text-start text-xs font-medium uppercase text-gray-500">
                  Subject
                </TableCell>
                <TableCell isHeader className="px-4 py-2.5 text-end text-xs font-medium uppercase text-gray-500">
                  Obtained
                </TableCell>
                <TableCell isHeader className="px-4 py-2.5 text-end text-xs font-medium uppercase text-gray-500">
                  Total
                </TableCell>
                <TableCell isHeader className="px-4 py-2.5 text-end text-xs font-medium uppercase text-gray-500">
                  Grade
                </TableCell>
                <TableCell isHeader className="px-4 py-2.5 text-end text-xs font-medium uppercase text-gray-500">
                  Status
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {student.subjects.map((sub) => (
                <TableRow key={sub.subject}>
                  <TableCell className="px-4 py-2.5 text-sm font-medium text-gray-800 dark:text-white/90">
                    {sub.subject}
                  </TableCell>
                  <TableCell className="px-4 py-2.5 text-end text-sm text-gray-700 dark:text-gray-300">
                    {sub.marksObtained ?? "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2.5 text-end text-sm text-gray-700 dark:text-gray-300">
                    {sub.totalMarks}
                  </TableCell>
                  <TableCell className="px-4 py-2.5 text-end text-sm text-gray-700 dark:text-gray-300">
                    {sub.grade ?? "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2.5 text-end">
                    {sub.passed === null ? (
                      <Badge color="light" size="sm">
                        Pending
                      </Badge>
                    ) : (
                      <Badge color={sub.passed ? "success" : "error"} size="sm">
                        {sub.passed ? "Pass" : "Fail"}
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Grand Total</p>
            <p className="mt-1 text-base font-semibold text-gray-900 dark:text-white/90">
              {student.totalObtained} / {student.totalMarks}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Percentage</p>
            <p className="mt-1 text-base font-semibold text-gray-900 dark:text-white/90">
              {student.percentage !== null ? `${student.percentage}%` : "-"}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Overall Result</p>
            <div className="mt-1">
              <Badge color={resultBadgeColor} size="sm">
                {student.result}
              </Badge>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Position</p>
            <p className="mt-1 text-base font-semibold text-gray-900 dark:text-white/90">
              {student.position ? `#${student.position}` : "-"}
            </p>
          </div>
        </div>

        <div className="mt-10 hidden grid-cols-2 gap-12 pt-8 text-center text-xs text-gray-600 print:grid">
          <div className="border-t border-gray-400 pt-2">Controller of Examinations</div>
          <div className="border-t border-gray-400 pt-2">Principal / Nazim-e-Talimat</div>
        </div>
      </div>
    </Modal>
  );
};

export default StudentResultCardModal;
