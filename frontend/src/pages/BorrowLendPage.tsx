import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { format } from "date-fns";
import { Skeleton } from "../components/ui/Skeleton";
import { cn } from "../lib/cn";
import type { ExpenseDataApi } from "../hooks/useExpenses";
import type { BorrowRecord } from "../types";
import { PaymentModal } from "../components/borrow/PaymentModal";
import { getProgressPercent, getRemaining, getSettlementStatus, getTotalPaid } from "../lib/borrow";

const BorrowLendPage = () => {
  const { borrows, loading, load, addBorrow, updateBorrow, removeBorrow, addBorrowPayment, settleBorrow } =
    useOutletContext<ExpenseDataApi>();
  const [openForm, setOpenForm] = useState(false);
  const [openPaymentFor, setOpenPaymentFor] = useState<BorrowRecord | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [friendName, setFriendName] = useState("");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState<"borrowed" | "lent">("borrowed");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setFriendName("");
    setAmount("");
    setDirection("borrowed");
    setNote("");
  };

  const closeFormModal = () => {
    setOpenForm(false);
    resetForm();
  };

  const openForCreate = () => {
    resetForm();
    setOpenForm(true);
  };

  const openForEdit = (record: BorrowRecord) => {
    setEditingId(record._id);
    setFriendName(record.friendName);
    setAmount(String(record.amount));
    setDirection(record.direction);
    setNote(record.note || "");
    setOpenForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateBorrow(editingId, {
          friendName,
          amount: Number(amount),
          direction,
          note: note.trim() || undefined,
        });
      } else {
        await addBorrow({
          friendName,
          amount: Number(amount),
          direction,
          note: note.trim() || undefined,
        });
      }
      closeFormModal();
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this record?")) return;
    await removeBorrow(id);
    await load();
  };

  const handleSettle = async (id: string) => {
    await settleBorrow(id);
    await load();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Borrow / Lend</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Track money with friends</p>
        </div>
        <button
          type="button"
          onClick={openForCreate}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
        >
          <Plus className="h-5 w-5" />
          New record
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      ) : borrows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500 dark:border-slate-600 dark:text-slate-400">
          No borrow/lend records yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {borrows.map((b) => (
            <motion.div
              key={b._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-slate-900/80"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {b.direction === "borrowed" ? "Borrowed from" : "Lent to"}
                  </p>
                  <p className="text-lg font-semibold text-slate-900 dark:text-white">{b.friendName}</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    getSettlementStatus(b) === "Settled"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200"
                  )}
                >
                  {getSettlementStatus(b)}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Total Amount</p>
                  <p className="font-semibold text-slate-900 dark:text-white">₹{b.amount.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Paid Amount</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    ₹{getTotalPaid(b).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <p
                className={cn(
                  "mt-2 text-sm font-semibold",
                  getRemaining(b) === 0
                    ? "text-emerald-700 dark:text-emerald-300"
                    : b.direction === "borrowed"
                    ? "text-red-600 dark:text-red-300"
                    : "text-emerald-700 dark:text-emerald-300"
                )}
              >
                Remaining Amount: ₹{getRemaining(b).toLocaleString("en-IN")}
              </p>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500"
                  style={{ width: `${getProgressPercent(b)}%` }}
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openForEdit(b)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(b._id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50 dark:border-red-800/50 dark:text-red-300 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
                <button
                  type="button"
                  disabled={getRemaining(b) === 0}
                  onClick={() => setOpenPaymentFor(b)}
                  className="inline-flex items-center gap-1 rounded-xl border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-700/50 dark:text-blue-300 dark:hover:bg-blue-900/20"
                >
                  Add Payment
                </button>
                <button
                  type="button"
                  disabled={getRemaining(b) === 0}
                  onClick={() => void handleSettle(b._id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-700/50 dark:text-emerald-300 dark:hover:bg-emerald-900/20"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Settle Full
                </button>
              </div>

              {b.payments?.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Payment History
                  </p>
                  <div className="space-y-1.5">
                    {b.payments.map((payment, idx) => (
                      <p key={`${b._id}-${idx}`} className="text-sm text-slate-700 dark:text-slate-200">
                        + ₹{Number(payment.amount).toLocaleString("en-IN")} on {format(new Date(payment.date), "MMM d")}
                        {payment.note ? ` - ${payment.note}` : ""}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {openForm && (
        <div className="fixed inset-0 z-[70] bg-slate-900/40 p-3 backdrop-blur-[1px] sm:p-5">
          <div className="mx-auto mt-8 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-soft-lg dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {editingId ? "Edit borrow / lend" : "Add borrow / lend"}
            </h2>
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Create or update a borrow record</p>
            <form onSubmit={submit} className="space-y-4">
              <input
                required
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="Friend name"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-semibold focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as "borrowed" | "lent")}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              >
                <option value="borrowed">Borrowed</option>
                <option value="lent">Lent</option>
              </select>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (optional)"
                className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="w-1/2 rounded-2xl border border-slate-300 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-1/2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-soft transition hover:opacity-95 disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PaymentModal
        open={Boolean(openPaymentFor)}
        maxAmount={openPaymentFor ? getRemaining(openPaymentFor) : 0}
        onClose={() => setOpenPaymentFor(null)}
        onSave={async (payload) => {
          if (!openPaymentFor) return;
          await addBorrowPayment(openPaymentFor._id, payload);
          await load();
        }}
      />
    </div>
  );
};

export default BorrowLendPage;
