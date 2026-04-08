import { motion } from "framer-motion";
import { PlusCircle } from "lucide-react";

/** Route opens the global add modal via AppLayout; this page is the desktop sidebar target. */
const AddExpensePage = () => (
  <div className="mx-auto max-w-xl py-12 text-center">
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-soft-lg">
        <PlusCircle className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Add expense</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        The add form should be open. Use the floating + button anytime.
      </p>
    </motion.div>
  </div>
);

export default AddExpensePage;
