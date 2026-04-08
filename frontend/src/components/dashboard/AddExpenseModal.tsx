import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import type { ExpenseCategory } from "../../types";
import { cn } from "../../lib/cn";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    note: string;
  }) => Promise<void>;
}

const categories: { id: ExpenseCategory; label: string; emoji: string; color: string }[] = [
  { id: "Food", label: "Food", emoji: "🍔", color: "from-orange-400 to-amber-500" },
  { id: "Petrol", label: "Petrol", emoji: "⛽", color: "from-blue-500 to-indigo-600" },
  { id: "Travel", label: "Travel", emoji: "🚗", color: "from-emerald-500 to-teal-600" },
  { id: "Service", label: "Service (Bike/Car)", emoji: "🛠️", color: "from-red-500 to-rose-600" },
];

export const AddExpenseModal = ({ open, onClose, onSave }: Props) => {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Food");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setTitle("");
    setAmount("");
    setCategory("Food");
    setDate(new Date().toISOString().split("T")[0]);
    setNote("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        title: title || "Expense",
        amount: Number(amount),
        category,
        date,
        note,
      });
      reset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden
          />
          <div className="fixed inset-0 z-[70] overflow-y-auto p-3 sm:p-5">
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              className="mx-auto mt-2 w-full max-w-lg rounded-2xl border border-slate-200/80 bg-white shadow-soft-lg dark:border-slate-700 dark:bg-slate-900 sm:mt-8"
            >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-t-2xl border-b border-slate-100 bg-white/90 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Add expense</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Log a transaction in seconds</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0">
                <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-lg font-semibold text-slate-900 transition focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Coffee, fuel, rent..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
              </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Category
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-2xl border-2 p-3 text-center transition hover:scale-[1.02]",
                        category === c.id
                          ? `border-transparent bg-gradient-to-br ${c.color} text-white shadow-soft`
                          : "border-slate-200 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                      )}
                    >
                      <span className="text-2xl">{c.emoji}</span>
                      <span className="text-xs font-medium">{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0">
                <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Notes
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Optional details"
                  className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                />
              </div>
              </div>

              <div className="sticky bottom-0 -mx-5 mt-1 rounded-b-2xl border-t border-slate-100 bg-white/95 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:opacity-95 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save expense"}
                </button>
              </div>
            </form>
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
