import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const SettingsPage = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Settings</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Account and appearance</p>
      </motion.div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900/80">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Profile</h2>
        <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{user?.name}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Monthly budget:{" "}
          <span className="font-semibold text-slate-900 dark:text-white">
            ₹{(user?.monthlyBudget ?? 0).toLocaleString("en-IN")}
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900/80">
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Appearance</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Dark mode reduces eye strain</p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>

      <button
        type="button"
        onClick={logout}
        className="w-full rounded-2xl border border-red-200 bg-red-50 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50"
      >
        Log out
      </button>
    </div>
  );
};

export default SettingsPage;
