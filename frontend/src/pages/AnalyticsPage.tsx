import { motion } from "framer-motion";
import { useOutletContext } from "react-router-dom";
import { DashboardCharts } from "../components/dashboard/DashboardCharts";
import { StatCards } from "../components/dashboard/StatCards";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../context/AuthContext";
import type { ExpenseDataApi } from "../hooks/useExpenses";
import { useMemo } from "react";

const AnalyticsPage = () => {
  const { user } = useAuth();
  const { expenses, loading } = useOutletContext<ExpenseDataApi>();

  const totalExpenses = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const monthlySpending = useMemo(() => {
    const now = new Date();
    return expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, e) => s + e.amount, 0);
  }, [expenses]);
  const budget = user?.monthlyBudget ?? 0;
  const savings = budget > 0 ? Math.max(0, budget - monthlySpending) : 0;
  const totalBalance = budget > 0 ? Math.max(0, budget - monthlySpending) : totalExpenses;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Analytics</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Visualize spending patterns and trends</p>
      </motion.div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : (
        <StatCards
          totalBalance={totalBalance}
          totalExpenses={totalExpenses}
          monthlySpending={monthlySpending}
          savings={savings}
        />
      )}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[320px]" />
          <Skeleton className="h-[320px]" />
        </div>
      ) : expenses.length === 0 ? (
        <EmptyState title="No data yet" description="Add expenses to unlock charts." />
      ) : (
        <DashboardCharts expenses={expenses} />
      )}
    </div>
  );
};

export default AnalyticsPage;
