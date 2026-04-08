import { motion } from "framer-motion";
import type { ExpenseCategory } from "../../types";
import { cn } from "../../lib/cn";

interface Props {
  totals: Record<ExpenseCategory, number>;
  onSelect?: (category: ExpenseCategory | null) => void;
  selected?: ExpenseCategory | null;
}

const config: { id: ExpenseCategory; label: string; emoji: string; ring: string; bg: string }[] = [
  { id: "Food", label: "Food", emoji: "🍔", ring: "ring-orange-400/40", bg: "from-orange-400 to-amber-500" },
  { id: "Petrol", label: "Petrol", emoji: "⛽", ring: "ring-blue-400/40", bg: "from-blue-500 to-indigo-600" },
  { id: "Travel", label: "Travel", emoji: "🚗", ring: "ring-emerald-400/40", bg: "from-emerald-500 to-teal-600" },
  { id: "Service", label: "Service (Bike/Car)", emoji: "🛠️", ring: "ring-red-400/40", bg: "from-red-500 to-rose-600" },
];

export const CategoryCards = ({ totals, onSelect, selected }: Props) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {config.map((c, i) => (
      <motion.button
        key={c.id}
        type="button"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.06 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelect?.(selected === c.id ? null : c.id)}
        className={cn(
          "relative overflow-hidden rounded-2xl border bg-white p-5 text-left shadow-soft transition dark:bg-slate-900",
          selected === c.id ? `ring-2 ${c.ring} border-transparent` : "border-slate-200/80 dark:border-slate-700"
        )}
      >
        <div className={`mb-3 inline-flex rounded-xl bg-gradient-to-br ${c.bg} p-2.5 text-xl shadow-soft`}>{c.emoji}</div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{c.label}</p>
        <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
          ₹{totals[c.id].toLocaleString("en-IN", { maximumFractionDigits: 0 })}
        </p>
        <p className="mt-1 text-xs text-slate-500">Total spent</p>
      </motion.button>
    ))}
  </div>
);
