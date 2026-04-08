import { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { CalendarDays, Search } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { CategoryCards } from "../components/dashboard/CategoryCards";
import { DashboardCharts } from "../components/dashboard/DashboardCharts";
import { EditExpenseModal } from "../components/dashboard/EditExpenseModal";
import { StatCards } from "../components/dashboard/StatCards";
import { TransactionsTable } from "../components/dashboard/TransactionsTable";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../context/AuthContext";
import type { ExpenseDataApi } from "../hooks/useExpenses";
import type { Expense, ExpenseCategory } from "../types";

const emptyTotals = (): Record<ExpenseCategory, number> => ({
  Food: 0,
  Petrol: 0,
  Travel: 0,
  Service: 0,
});

const DashboardPage = () => {
  const { user } = useAuth();
  const { expenses, loading, load, updateExpense, removeExpense } = useOutletContext<ExpenseDataApi>();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [editing, setEditing] = useState<Expense | null>(null);
  const [monthView, setMonthView] = useState<"current" | "previous" | "all" | "custom">("current");
  const [selectedMonth, setSelectedMonth] = useState(() => format(new Date(), "yyyy-MM"));
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const monthPickerRef = useRef<HTMLDivElement | null>(null);

  const applyFilters = () => {
    void load({
      category: categoryFilter || undefined,
      from: from || undefined,
      to: to || undefined,
    });
  };

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const previousMonthDate = new Date(currentYear, currentMonth - 1, 1);
  const previousMonth = previousMonthDate.getMonth();
  const previousYear = previousMonthDate.getFullYear();
  const selectedMonthDate = useMemo(() => {
    const [y, m] = selectedMonth.split("-").map((n) => Number(n));
    return new Date(y, (m || 1) - 1, 1);
  }, [selectedMonth]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMonthPickerOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      const el = monthPickerRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) setMonthPickerOpen(false);
    };
    if (monthPickerOpen) {
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("mousedown", onMouseDown);
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, [monthPickerOpen]);

  const visibleExpenses = useMemo(() => {
    if (monthView === "all") return expenses;
    if (monthView === "custom") {
      return expenses.filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === selectedMonthDate.getMonth() && d.getFullYear() === selectedMonthDate.getFullYear();
      });
    }
    return expenses.filter((e) => {
      const d = new Date(e.date);
      if (monthView === "current") {
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }
      return d.getMonth() === previousMonth && d.getFullYear() === previousYear;
    });
  }, [expenses, monthView, currentMonth, currentYear, previousMonth, previousYear, selectedMonthDate]);

  const totalsByCategory = useMemo(() => {
    const m = emptyTotals();
    for (const e of visibleExpenses) {
      m[e.category] += e.amount;
    }
    return m;
  }, [visibleExpenses]);

  const totalExpenses = useMemo(
    () => visibleExpenses.reduce((s, e) => s + e.amount, 0),
    [visibleExpenses]
  );

  const monthlySpending = useMemo(() => {
    // For the selected month view, total visible expenses is the spending to show.
    return totalExpenses;
  }, [totalExpenses]);

  const budget = user?.monthlyBudget ?? 0;
  const totalBalance = budget > 0 ? Math.max(0, budget - monthlySpending) : totalExpenses;
  const savings = budget > 0 ? Math.max(0, budget - monthlySpending) : 0;

  const handleDelete = async (id: string) => {
    await removeExpense(id);
    await load({
      category: categoryFilter || undefined,
      from: from || undefined,
      to: to || undefined,
    });
  };

  const handleSaveEdit = async (exp: Expense) => {
    await updateExpense(exp);
    setEditing(null);
    await load({
      category: categoryFilter || undefined,
      from: from || undefined,
      to: to || undefined,
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <CalendarDays className="h-4 w-4" />
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing{" "}
            {monthView === "current"
              ? format(now, "MMMM yyyy")
              : monthView === "previous"
              ? format(previousMonthDate, "MMMM yyyy")
              : monthView === "custom"
              ? format(selectedMonthDate, "MMMM yyyy")
              : "all time"}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1 text-xs font-medium text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200">
            <button
              type="button"
              onClick={() => setMonthView("current")}
              className={`rounded-xl px-3 py-1.5 ${
                monthView === "current"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : ""
              }`}
            >
              This month
            </button>
            <button
              type="button"
              onClick={() => setMonthView("previous")}
              className={`rounded-xl px-3 py-1.5 ${
                monthView === "previous"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : ""
              }`}
            >
              Previous month
            </button>
            <div ref={monthPickerRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setMonthView("custom");
                  setMonthPickerOpen((v) => !v);
                }}
                className={`rounded-xl px-3 py-1.5 ${
                  monthView === "custom"
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : ""
                }`}
              >
                Choose month
              </button>
              {monthPickerOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft-lg dark:border-slate-700 dark:bg-slate-900">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Month
                  </label>
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => {
                      setSelectedMonth(e.target.value);
                      setMonthView("custom");
                      setMonthPickerOpen(false);
                    }}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMonthView("all")}
              className={`rounded-xl px-3 py-1.5 ${
                monthView === "all"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : ""
              }`}
            >
              All time
            </button>
          </div>
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-soft focus-ring dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : (
        <StatCards
          totalBalance={budget > 0 ? totalBalance : totalExpenses}
          totalExpenses={totalExpenses}
          monthlySpending={monthlySpending}
          savings={savings}
        />
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-slate-900/80">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Filters</h2>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <label className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            From
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </label>
          <label className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            To
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </label>
          <button
            type="button"
            onClick={applyFilters}
            className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-soft"
          >
            Apply filters
          </button>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Expense categories</h2>
        <CategoryCards
          totals={totalsByCategory}
          selected={categoryFilter}
          onSelect={(cat) => {
            setCategoryFilter(cat);
            void load({
              category: cat || undefined,
              from: from || undefined,
              to: to || undefined,
            });
          }}
        />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Analytics</h2>
        {loading ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-[320px] w-full" />
            <Skeleton className="h-[320px] w-full" />
          </div>
        ) : visibleExpenses.length === 0 ? (
          <EmptyState />
        ) : (
          <DashboardCharts expenses={visibleExpenses} />
        )}
      </section>

      <section>
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : visibleExpenses.length === 0 ? (
          <EmptyState title="No transactions" description="Add an expense using the + button." />
        ) : (
          <TransactionsTable expenses={visibleExpenses} search={search} onEdit={setEditing} onDelete={handleDelete} />
        )}
      </section>

      <EditExpenseModal expense={editing} onClose={() => setEditing(null)} onSave={handleSaveEdit} />
    </div>
  );
};

export default DashboardPage;
