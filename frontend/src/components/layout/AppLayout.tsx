import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { AddExpenseModal } from "../dashboard/AddExpenseModal";
import { useExpenses } from "../../hooks/useExpenses";
import type { ExpenseCategory } from "../../types";

export const AppLayout = () => {
  const expenseApi = useExpenses();
  const { load } = expenseApi;
  const [addOpen, setAddOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (location.pathname === "/add-expense") {
      setAddOpen(true);
    }
  }, [location.pathname]);

  const closeModal = () => {
    setAddOpen(false);
    if (location.pathname === "/add-expense") {
      navigate("/", { replace: true });
    }
  };

  const handleSave = async (data: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    note: string;
  }) => {
    try {
      await expenseApi.addExpense(data);
      await expenseApi.load();
      closeModal();
    } catch {
      /* toast shown in hook; keep modal open */
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        <Navbar />
        <MobileNav />
        <main className="flex-1 p-4 lg:p-8">
          <Outlet context={expenseApi} />
        </main>
      </div>

      <motion.button
        type="button"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setAddOpen(true)}
        className="fixed bottom-20 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-soft-lg ring-4 ring-white/60 dark:ring-slate-950/60 lg:bottom-8 lg:right-8"
        aria-label="Add expense"
      >
        <Plus className="h-7 w-7" />
      </motion.button>

      <AddExpenseModal open={addOpen} onClose={closeModal} onSave={handleSave} />
    </div>
  );
};
