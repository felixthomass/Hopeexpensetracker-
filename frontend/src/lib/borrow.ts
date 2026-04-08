import type { BorrowRecord } from "../types";

export const getTotalPaid = (record: BorrowRecord) =>
  Math.min(
    record.amount,
    Math.max(
      record.totalPaid ?? record.paid ?? record.payments?.reduce((sum, p) => sum + Number(p.amount || 0), 0) ?? 0,
      0
    )
  );

export const getRemaining = (record: BorrowRecord) => Math.max(record.amount - getTotalPaid(record), 0);

export const getSettlementStatus = (record: BorrowRecord) => (getRemaining(record) === 0 ? "Settled" : "Pending");

export const getProgressPercent = (record: BorrowRecord) => {
  if (record.amount <= 0) return 0;
  return Math.min(100, Math.round((getTotalPaid(record) / record.amount) * 100));
};
