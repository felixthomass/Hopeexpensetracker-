import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Mail, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../lib/apiError";

const SignupPage = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", monthlyBudget: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signup(form.name, form.email, form.password, Number(form.monthlyBudget || 0));
      navigate("/");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white/90 p-8 shadow-soft-lg backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
      >
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-soft">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Create account</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Start tracking in minutes</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span className="mb-1 flex items-center gap-2">
              <User className="h-4 w-4 text-slate-400" />
              Full name
            </span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span className="mb-1 flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" />
              Email
            </span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span className="mb-1 flex items-center gap-2">
              <Lock className="h-4 w-4 text-slate-400" />
              Password
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              autoComplete="new-password"
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">At least 6 characters (required by the server).</p>
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Monthly budget (optional, ₹)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.monthlyBudget}
              onChange={(e) => setForm({ ...form, monthlyBudget: e.target.value })}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </label>
          {error && (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-soft disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            Login
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default SignupPage;
