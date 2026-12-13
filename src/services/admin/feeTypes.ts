import type { PaginationMeta } from "./communicationService";

export type PaymentMethod =
  | "Cash"
  | "Bank Transfer"
  | "Cheque"
  | "Online"
  | "Mobile Wallet";

export const PAYMENT_METHODS: PaymentMethod[] = [
  "Cash",
  "Bank Transfer",
  "Cheque",
  "Online",
  "Mobile Wallet",
];

export type VoucherStatus = "Pending" | "Partial" | "Paid" | "Cancelled";
export const VOUCHER_STATUSES: VoucherStatus[] = [
  "Pending",
  "Partial",
  "Paid",
  "Cancelled",
];

export interface FeeStructureRecord {
  id: number;
  level: "Darja" | "Department";
  department: { id: number; name: string } | null;
  darja: { id: number; name: string } | null;
  amount: number;
  effectiveFrom: string;
  effectiveTo: string | null;
  description: string | null;
  isCurrent: boolean;
}

export interface CreateFeeStructurePayload {
  darjaId?: number;
  departmentId?: number;
  amount: number;
  effectiveFrom: string;
  effectiveTo?: string | null;
  description?: string | null;
}

export interface VoucherPaymentItem {
  id: number;
  receiptNo: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  referenceNo: string | null;
  remarks: string | null;
}

export interface FeeVoucherRecord {
  id: number;
  voucherNo: string;
  student: { id: number; admissionNo: string; fullName: string };
  month: string;
  monthlyFee: number;
  discount: number;
  netPayable: number;
  paid: number;
  outstanding: number;
  dueDate: string;
  status: VoucherStatus;
  overdue: boolean;
  feeStructureId: number | null;
}

export interface FeeVoucherDetail extends FeeVoucherRecord {
  payments: VoucherPaymentItem[];
}

export interface GenerateVouchersPayload {
  month: string;
  dueDate?: string;
  darjaId?: number;
  studentId?: number;
}

export interface GenerateVouchersResult {
  month: string;
  created: number;
  alreadyHadVoucher: number;
  noFeeSet: string[];
}

export interface FeePaymentRecord {
  id: number;
  receiptNo: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  referenceNo: string | null;
  remarks: string | null;
  receivedBy: string | null;
  student: { id: number; admissionNo: string; fullName: string };
  voucher: {
    id: number;
    voucherNo: string;
    month: string;
    netPayable: number;
    paid: number;
    outstanding: number;
    status: VoucherStatus;
  };
}

export interface CreateFeePaymentPayload {
  voucherId: number;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  paymentDate?: string;
  referenceNo?: string | null;
  remarks?: string | null;
}

export interface FeeDueRow {
  voucherId: number;
  voucherNo: string;
  student: { id: number; admissionNo: string; fullName: string };
  month: string;
  dueDate: string;
  netPayable: number;
  paid: number;
  outstanding: number;
  status: VoucherStatus;
  overdue: boolean;
}

export interface FeeDefaulterRow {
  student: {
    id: number;
    admissionNo: string;
    fullName: string;
    status: string;
    contactNumber: string | null;
  };
  darja: string | null;
  guardian: { fullName: string; contactNumber: string | null };
  overdueVouchers: number;
  overdueAmount: number;
  oldestDueDate: string;
}

export interface FeeCollectionReport {
  fromDate: string;
  toDate: string;
  totalCollected: number;
  payments: number;
  byMethod: Array<{ method: string; payments: number; amount: number }>;
  byDay: Array<{ date: string; payments: number; amount: number }>;
}

export interface PaginatedFeeResult<T> {
  data: T[];
  pagination: PaginationMeta;
}
