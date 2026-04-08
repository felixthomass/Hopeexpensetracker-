import { motion } from "framer-motion";
import { Wallet } from "lucide-react";

interface Props {
  title?: string;
  description?: string;
}

export const EmptyState = ({
  title = "Nothing here yet",
  description = "Add your first expense to see insights and trends.",
}: Props) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 px-8 py-16 text-center dark:border-slate-600 dark:bg-slate-900/40"
  >
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-soft-lg">
      <Wallet className="h-8 w-8" />
    </div>
    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
  </motion.div>
);
