import React from "react";
import { DocsIcon, DownloadIcon } from "@/icons";
import Button from "@/components/ui/button/Button";

export interface ReportMetadataItem {
  label: string;
  value: string;
}

interface PrintableReportLayoutProps {
  title: string;
  subtitle?: string;
  institutionName?: string;
  metadata?: ReportMetadataItem[];
  onExportCsv?: () => void;
  isExportingCsv?: boolean;
  showPrintButton?: boolean;
  extraActions?: React.ReactNode;
  children: React.ReactNode;
}

const PrintableReportLayout: React.FC<PrintableReportLayoutProps> = ({
  title,
  subtitle,
  institutionName = "Madrasa Uloom-e-Islamia",
  metadata = [],
  onExportCsv,
  isExportingCsv = false,
  showPrintButton = true,
  extraActions,
  children,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="printable-report rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-gray-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400 print:text-gray-700">
            {institutionName}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-gray-900 dark:text-white/95 print:text-gray-900">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400 print:text-gray-600">
              {subtitle}
            </p>
          )}
        </div>

        {(showPrintButton || onExportCsv || extraActions) && (
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {extraActions}
            {onExportCsv && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                startIcon={<DownloadIcon className="h-4 w-4" />}
                onClick={onExportCsv}
                disabled={isExportingCsv}
              >
                {isExportingCsv ? "Exporting..." : "Export CSV"}
              </Button>
            )}
            {showPrintButton && (
              <Button
                type="button"
                size="sm"
                startIcon={<DocsIcon className="h-4 w-4" />}
                onClick={handlePrint}
              >
                Print Report
              </Button>
            )}
          </div>
        )}
      </div>

      {metadata.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {metadata.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-700 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300 print:border-gray-300 print:bg-white print:text-gray-800"
            >
              <span className="font-medium text-gray-500 dark:text-gray-400 print:text-gray-600">
                {item.label}:
              </span>
              <span className="font-semibold text-gray-800 dark:text-white/90 print:text-gray-900">
                {item.value}
              </span>
            </span>
          ))}
        </div>
      )}

      <div className="mt-5">{children}</div>
    </div>
  );
};

export default PrintableReportLayout;
