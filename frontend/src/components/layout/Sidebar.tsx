import {
  LayoutDashboard,
  PlusCircle,
  PieChart,
  HandCoins,
  UserRound,
  Settings,
  List,
  LogOut,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/all-expense-tracker", label: "All expense_tracker", icon: LayoutDashboard },
  { to: "/add-expense", label: "Add Expense", icon: PlusCircle },
  { to: "/expense-details", label: "Expense details", icon: List },
  { to: "/analytics", label: "Analytics", icon: PieChart },
  { to: "/borrow", label: "Borrow/Lend", icon: HandCoins },
  { to: "/profile", label: "Profile", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const Sidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white/90 py-6 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90 lg:flex">
      <div className="px-4 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Menu</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {links.map((link, i) => (
          <motion.div
            key={link.to}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <NavLink
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-soft"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                )
              }
            >
              <link.icon className="h-5 w-5 shrink-0" />
              {link.label}
            </NavLink>
          </motion.div>
        ))}
      </nav>
      <div className="mt-auto border-t border-slate-200/80 px-3 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};
