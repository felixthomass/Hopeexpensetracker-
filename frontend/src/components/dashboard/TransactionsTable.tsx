import { motion } from "framer-motion";
import { format } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import type { Expense } from "../../types";
import { cn } from "../../lib/cn";

interface Props {
  expenses: Expense[];
  search: string;
  onEdit: (e: Expense) => void;
  onDelete: (id: string) => void;
}

const statusFor = () => "Completed";

const categoryLabel = (category: Expense["category"]) => {
  if (category === "Service") return "Service (Bike/Car)";
  return category;
};

export const TransactionsTable = ({ expenses, search, onEdit, onDelete }: Props) => {
  const q = search.trim().toLowerCase();
  const filtered = q
    ? expenses.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          (e.note || "").toLowerCase().includes(q)
      )
    : expenses;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft dark:border-slate-700 dark:bg-slate-900/80">
      <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Expense details</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Stripe-style table with actions</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Title</th>
              <th className="px-6 py-3">Category</th>
              <th className="px-6 py-3">Notes</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 20).map((e, i) => (
              <motion.tr
                key={e._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
                className={cn(
                  "border-b border-slate-100 transition hover:bg-indigo-50/50 dark:border-slate-800 dark:hover:bg-slate-800/40",
                  i % 2 === 0 ? "bg-white dark:bg-slate-900/40" : "bg-slate-50/50 dark:bg-slate-900/20"
                )}
              >
                <td className="px-6 py-3.5 text-slate-700 dark:text-slate-300">
                  {format(new Date(e.date), "MMM d, yyyy")}
                </td>
                <td className="px-6 py-3.5 text-slate-700 dark:text-slate-200 max-w-[200px] truncate">
                  {e.title}
                </td>
                <td className="px-6 py-3.5">
                  <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {categoryLabel(e.category)}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400 max-w-[260px] truncate">
                  {e.note || "—"}
                </td>
                <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-white">
                  ₹{e.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-3.5">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      statusFor() === "Completed"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200"
                    )}
                  >
                    {statusFor()}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(e)}
                      className="rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(e._id)}
                      className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
