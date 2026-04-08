export type ExpenseCategory = "Food" | "Petrol" | "Travel" | "Service";

export interface User {
  id: string;
  name: string;
  email: string;
  monthlyBudget: number;
  profileImage?: string;
}

export interface Expense {
  _id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  note?: string;
  date: string;
}

export interface BorrowRecord {
  _id: string;
  friendName: string;
  amount: number;
  direction: "borrowed" | "lent";
  paid: number;
  totalPaid: number;
  remaining: number;
  status: "pending" | "settled";
  payments: {
    amount: number;
    date: string;
    note?: string;
  }[];
  dueDate?: string;
  note?: string;
}
