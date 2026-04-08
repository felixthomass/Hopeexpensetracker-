import { useCallback, useState } from "react";
import { toast } from "sonner";
import api from "../services/api";
import type { BorrowRecord, Expense, ExpenseCategory } from "../types";

export interface ExpenseFilters {
  category?: string;
  from?: string;
  to?: string;
}

export function useExpenses() {
  const getApiErrorMessage = (error: unknown, fallback: string) => {
    if (typeof error === "object" && error && "response" in error) {
      const response = (error as { response?: { data?: { message?: string; error?: string } } }).response;
      const msg = response?.data?.error || response?.data?.message;
      if (msg) return msg;
    }
    return fallback;
  };

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (filters?: ExpenseFilters) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filters?.category) params.category = filters.category;
      if (filters?.from) params.from = filters.from;
      if (filters?.to) params.to = filters.to;

      const [expenseRes, borrowRes] = await Promise.all([
        api.get("/expenses", { params }),
        api.get("/borrows"),
      ]);
      setExpenses(expenseRes.data.expenses || []);
      setBorrows(borrowRes.data.borrows || []);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  const addExpense = async (data: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    note: string;
  }) => {
    try {
      await api.post("/add-expense", data);
      toast.success("Expense added");
    } catch {
      toast.error("Could not add expense");
      throw new Error("addExpense failed");
    }
  };

  const updateExpense = async (expense: Expense) => {
    try {
      await api.put("/update-expense", {
        id: expense._id,
        title: expense.title,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        note: expense.note || "",
      });
      toast.success("Expense updated");
    } catch {
      toast.error("Could not update expense");
      throw new Error("updateExpense failed");
    }
  };

  const removeExpense = async (id: string) => {
    try {
      await api.delete("/delete-expense", { params: { id } });
      toast.success("Expense deleted");
    } catch {
      toast.error("Could not delete expense");
      throw new Error("removeExpense failed");
    }
  };

  const addBorrow = async (data: {
    friendName: string;
    amount: number;
    direction: "borrowed" | "lent";
    note?: string;
  }) => {
    try {
      await api.post("/borrow", data);
      toast.success("Borrow record saved");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save borrow record"));
      throw new Error("addBorrow failed");
    }
  };

  const updateBorrow = async (
    id: string,
    data: {
      friendName: string;
      amount: number;
      direction: "borrowed" | "lent";
      note?: string;
    }
  ) => {
    try {
      await api.put(`/borrow/${id}`, data);
      toast.success("Borrow record updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update borrow record"));
      throw new Error("updateBorrow failed");
    }
  };

  const removeBorrow = async (id: string) => {
    try {
      await api.delete(`/borrow/${id}`);
      toast.success("Borrow record deleted");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete borrow record"));
      throw new Error("removeBorrow failed");
    }
  };

  const addBorrowPayment = async (id: string, data: { amount: number; date: string; note?: string }) => {
    try {
      await api.post(`/borrow/pay/${id}`, data);
      toast.success("Payment added");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not add payment"));
      throw new Error("addBorrowPayment failed");
    }
  };

  const settleBorrow = async (id: string) => {
    try {
      await api.post(`/borrow/settle/${id}`);
      toast.success("Borrow settled");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not settle borrow"));
      throw new Error("settleBorrow failed");
    }
  };

  return {
    expenses,
    borrows,
    loading,
    load,
    addExpense,
    updateExpense,
    removeExpense,
    addBorrow,
    updateBorrow,
    removeBorrow,
    addBorrowPayment,
    settleBorrow,
  };
}

export type ExpenseDataApi = ReturnType<typeof useExpenses>;
