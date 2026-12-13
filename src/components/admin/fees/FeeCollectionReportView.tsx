import React from "react";
import { AdminDataTable, PrintableReportLayout } from "@/components/admin/common";
import {
  formatCurrency,
  formatDisplayDate,
  type FeeCollectionReport,
} from "@/services/admin";

interface FeeCollectionReportViewProps {
  data: FeeCollectionReport | null;
  fromDate: string;
  toDate: string;
  isLoading: boolean;
}

const FeeCollectionReportView: React.FC<FeeCollectionReportViewProps> = ({
  data,
  fromDate,
  toDate,
  isLoading,
}) => (
  <PrintableReportLayout
    title="Fee Collection Summary"
    metadata={[
      {
        label: "Period",
        value: `${formatDisplayDate(data?.fromDate ?? fromDate)} to ${formatDisplayDate(data?.toDate ?? toDate)}`,
      },
      { label: "Total Collected", value: formatCurrency(data?.totalCollected ?? 0) },
      { label: "Payments", value: String(data?.payments ?? 0) },
    ]}
  >
    <div className="space-y-5">
      <div>
        <h4 className="mb-2 text-sm font-semibold text-gray-800 dark:text-white/90">
          Collection by Payment Method
        </h4>
        <AdminDataTable
          columns={[
            {
              key: "method",
              header: "Method",
              render: (r) => <span className="text-sm font-medium">{r.method}</span>,
            },
            {
              key: "payments",
              header: "Payments",
              render: (r) => <span className="text-sm">{r.payments}</span>,
            },
            {
              key: "amount",
              header: "Amount",
              align: "end",
              render: (r) => (
                <span className="text-sm font-semibold">{formatCurrency(r.amount)}</span>
              ),
            },
          ]}
          rows={data?.byMethod ?? []}
          rowKey={(r) => r.method}
          isLoading={isLoading}
          emptyTitle="No fee collections in this period"
        />
      </div>

      {(data?.byDay.length ?? 0) > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold text-gray-800 dark:text-white/90">
            Daily Collection Breakdown
          </h4>
          <AdminDataTable
            columns={[
              {
                key: "date",
                header: "Date",
                render: (r) => <span className="text-sm">{formatDisplayDate(r.date)}</span>,
              },
              {
                key: "payments",
                header: "Payments",
                render: (r) => <span className="text-sm">{r.payments}</span>,
              },
              {
                key: "amount",
                header: "Amount",
                align: "end",
                render: (r) => (
                  <span className="text-sm font-semibold">{formatCurrency(r.amount)}</span>
                ),
              },
            ]}
            rows={data?.byDay ?? []}
            rowKey={(r) => r.date}
            emptyTitle="No daily breakdown"
          />
        </div>
      )}
    </div>
  </PrintableReportLayout>
);

export default FeeCollectionReportView;
