import { HandCoins, LayoutDashboard, PieChart, PlusCircle, Settings, UserRound, List } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "../../lib/cn";

const items = [
  { to: "/", icon: LayoutDashboard, label: "Home", end: true },
  { to: "/all-expense-tracker", icon: LayoutDashboard, label: "All" },
  { to: "/add-expense", icon: PlusCircle, label: "Add" },
  { to: "/expense-details", icon: List, label: "Expense details" },
  { to: "/analytics", icon: PieChart, label: "Analytics" },
  { to: "/borrow", icon: HandCoins, label: "Borrow" },
  { to: "/profile", icon: UserRound, label: "Profile" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export const MobileNav = () => (
  <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95 lg:hidden">
    {items.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          cn(
            "flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-medium transition",
            isActive
              ? "text-indigo-600 dark:text-indigo-400"
              : "text-slate-500 dark:text-slate-400"
          )
        }
      >
        <item.icon className="h-5 w-5" />
        {item.label}
      </NavLink>
    ))}
  </nav>
);
