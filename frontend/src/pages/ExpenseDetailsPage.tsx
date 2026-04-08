import { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { CalendarDays, Search, FileDown } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { CategoryCards } from "../components/dashboard/CategoryCards";
import { EditExpenseModal } from "../components/dashboard/EditExpenseModal";
import { TransactionsTable } from "../components/dashboard/TransactionsTable";
import { EmptyState } from "../components/ui/EmptyState";
import { Skeleton } from "../components/ui/Skeleton";
import type { ExpenseDataApi } from "../hooks/useExpenses";
import type { Expense, ExpenseCategory } from "../types";

// jsPDF built-in fonts don't reliably render ₹. Use a plain-text currency label in PDFs.
const formatAmountPdf = (amount: number) => `Rs ${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const statusFor = () => "Completed";

const categoryLabel = (category: ExpenseCategory | null) => {
  if (!category) return "All";
  if (category === "Service") return "Service (Bike/Car)";
  return category;
};

const getMonthLabel = (monthView: "current" | "previous" | "all" | "custom", now: Date, previousMonthDate: Date, selectedMonthDate: Date) => {
  if (monthView === "current") return format(now, "MMMM yyyy");
  if (monthView === "previous") return format(previousMonthDate, "MMMM yyyy");
  if (monthView === "custom") return format(selectedMonthDate, "MMMM yyyy");
  return "All time";
};

const ExpenseDetailsPage = () => {
  const { expenses, loading, load, updateExpense, removeExpense } = useOutletContext<ExpenseDataApi>();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Expense | null>(null);
  const [monthView, setMonthView] = useState<"current" | "previous" | "all" | "custom">("current");
  const [selectedMonth, setSelectedMonth] = useState(() => format(new Date(), "yyyy-MM"));
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | null>(null);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const monthPickerRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);

  const handleDelete = async (id: string) => {
    await removeExpense(id);
    await load();
  };

  const handleSaveEdit = async (exp: Expense) => {
    await updateExpense(exp);
    setEditing(null);
    await load();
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
    const m: Record<ExpenseCategory, number> = { Food: 0, Petrol: 0, Travel: 0, Service: 0 };
    for (const e of visibleExpenses) m[e.category] += e.amount;
    return m;
  }, [visibleExpenses]);

  const filteredExpenses = useMemo(() => {
    if (!categoryFilter) return visibleExpenses;
    return visibleExpenses.filter((e) => e.category === categoryFilter);
  }, [visibleExpenses, categoryFilter]);

  const onExportPdf = async () => {
    if (loading) return;
    if (filteredExpenses.length === 0) return;

    setExporting(true);
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);

      const reportNow = new Date();
      const reportPreviousMonthDate = new Date(reportNow.getFullYear(), reportNow.getMonth() - 1, 1);
      const monthLabel = getMonthLabel(monthView, reportNow, reportPreviousMonthDate, selectedMonthDate);

      const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      const primary: [number, number, number] = [79, 70, 229]; // indigo-ish
      const ink: [number, number, number] = [15, 23, 42];
      const muted: [number, number, number] = [100, 116, 139];

      const totalAmount = filteredExpenses.reduce((s, e) => s + e.amount, 0);
      const rowCount = filteredExpenses.length;
      const searchLabel = search.trim() ? `"${search.trim()}"` : "—";
      const catLabel = categoryLabel(categoryFilter);

      // Header bar
      doc.setFillColor(primary[0], primary[1], primary[2]);
      doc.rect(0, 0, pageWidth, 64, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.text("ExpenseTracker", 40, 38);
      doc.setFontSize(11);
      doc.text("Expense details report", 40, 54);
      doc.setFontSize(10);
      doc.text(format(reportNow, "MMM d, yyyy • HH:mm"), pageWidth - 40, 38, { align: "right" });

      // Summary cards
      const topY = 84;
      const gap = 10;
      const cardH = 46;
      const cardW = (pageWidth - 40 * 2 - gap * 3) / 4;
      const cardX = (i: number) => 40 + i * (cardW + gap);
      const drawCard = (i: number, label: string, value: string) => {
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(cardX(i), topY, cardW, cardH, 10, 10, "FD");
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.setFontSize(9);
        doc.text(label.toUpperCase(), cardX(i) + 12, topY + 18);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        doc.setFontSize(12);
        doc.text(value, cardX(i) + 12, topY + 36);
      };
      drawCard(0, "Month", monthLabel);
      drawCard(1, "Category", catLabel);
      drawCard(2, "Transactions", String(rowCount));
      drawCard(3, "Total amount", formatAmountPdf(totalAmount));

      // Filters line
      doc.setTextColor(muted[0], muted[1], muted[2]);
      doc.setFontSize(9);
      doc.text(`Search: ${searchLabel}`, 40, topY + cardH + 20);

      const head = [["Date", "Title", "Category", "Notes", "Amount", "Status"]];
      const body = filteredExpenses
        .slice(0, 2000) // keep PDF size reasonable
        .map((e) => [
          format(new Date(e.date), "MMM d, yyyy"),
          e.title || "",
          e.category === "Service" ? "Service (Bike/Car)" : e.category || "",
          e.note || "—",
          formatAmountPdf(e.amount),
          statusFor(),
        ]);

      autoTable(doc, {
        head,
        body,
        startY: topY + cardH + 34,
        margin: { left: 40, right: 40 },
        styles: {
          fontSize: 9.5,
          cellPadding: { top: 5, right: 6, bottom: 5, left: 6 },
          textColor: ink,
          lineColor: [226, 232, 240],
          lineWidth: 0.5,
        },
        headStyles: {
          fillColor: [241, 245, 249],
          textColor: [51, 65, 85],
          fontStyle: "bold",
        },
        alternateRowStyles: { fillColor: [250, 250, 251] },
        theme: "grid",
        columnStyles: {
          0: { cellWidth: 95 },
          1: { cellWidth: 140 },
          2: { cellWidth: 100 },
          3: { cellWidth: 220 },
          4: { cellWidth: 110, halign: "right", fontStyle: "bold" },
          5: { cellWidth: 90, halign: "center" },
        },
        didDrawPage: (data) => {
          const pageNumber = doc.getNumberOfPages();
          doc.setFontSize(9);
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(
            `Page ${pageNumber}`,
            pageWidth - 40,
            pageHeight - 22,
            { align: "right" }
          );
          doc.text("Generated by ExpenseTracker", 40, pageHeight - 22);

          // Redraw header bar for pages after the first.
          if (data.pageNumber > 1) {
            doc.setFillColor(primary[0], primary[1], primary[2]);
            doc.rect(0, 0, pageWidth, 40, "F");
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(12);
            doc.text("Expense details report", 40, 25);
          }
        },
      });

      doc.save(`expense-details_${monthView}_${selectedMonth}.pdf`);
    } finally {
      setExporting(false);
    }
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
            Expense details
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
                monthView === "current" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : ""
              }`}
            >
              This month
            </button>
            <button
              type="button"
              onClick={() => setMonthView("previous")}
              className={`rounded-xl px-3 py-1.5 ${
                monthView === "previous" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : ""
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
                  monthView === "custom" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : ""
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
                monthView === "all" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : ""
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

          <button
            type="button"
            onClick={() => void onExportPdf()}
            disabled={exporting || loading || filteredExpenses.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-soft transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileDown className="h-4 w-4" />
            {exporting ? "Exporting..." : "Export PDF"}
          </button>
        </div>
      </motion.div>

      <section>
        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : filteredExpenses.length === 0 ? (
          <EmptyState title="No transactions" description="Add an expense using the + button." />
        ) : (
          <TransactionsTable
            expenses={filteredExpenses}
            search={search}
            onEdit={setEditing}
            onDelete={handleDelete}
          />
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Expense categories</h2>
        <CategoryCards
          totals={totalsByCategory}
          selected={categoryFilter}
          onSelect={(cat) => setCategoryFilter(cat)}
        />
      </section>

      <EditExpenseModal expense={editing} onClose={() => setEditing(null)} onSave={handleSaveEdit} />
    </div>
  );
};

export default ExpenseDetailsPage;

