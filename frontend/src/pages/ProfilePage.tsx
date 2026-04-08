import { motion } from "framer-motion";
import { Check, ImagePlus, Mail, Pencil, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

const ProfilePage = () => {
  const { user, updateMonthlyBudget, updateProfileImage } = useAuth();
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");
  const [savingBudget, setSavingBudget] = useState(false);
  const [editingAvatar, setEditingAvatar] = useState(false);
  const [avatarInput, setAvatarInput] = useState("");
  const [savingAvatar, setSavingAvatar] = useState(false);

  useEffect(() => {
    setBudgetInput(String(user?.monthlyBudget ?? 0));
  }, [user?.monthlyBudget]);

  useEffect(() => {
    setAvatarInput(user?.profileImage || "");
  }, [user?.profileImage]);

  const saveBudget = async () => {
    const value = Number(budgetInput);
    if (!Number.isFinite(value) || value < 0) {
      toast.error("Enter a valid non-negative budget");
      return;
    }

    setSavingBudget(true);
    try {
      await updateMonthlyBudget(value);
      toast.success("Monthly budget updated");
      setEditingBudget(false);
    } catch {
      toast.error("Could not update monthly budget");
    } finally {
      setSavingBudget(false);
    }
  };

  const saveAvatar = async () => {
    setSavingAvatar(true);
    try {
      await updateProfileImage(avatarInput.trim());
      toast.success("Profile picture updated");
      setEditingAvatar(false);
    } catch {
      toast.error("Could not update profile picture");
    } finally {
      setSavingAvatar(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Profile</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Your account overview and spending snapshot</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900/80"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-soft">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt={user.name || "Profile"} className="h-full w-full object-cover" />
                ) : (
                  <UserRound className="h-7 w-7" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setEditingAvatar((prev) => !prev)}
                className="absolute -bottom-1 -right-1 rounded-lg bg-white p-1 text-slate-600 shadow-soft transition hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300"
                aria-label="Edit profile picture"
              >
                <ImagePlus className="h-3.5 w-3.5" />
              </button>
            </div>
            <div>
              <p className="text-xl font-semibold text-slate-900 dark:text-white">{user?.name || "User"}</p>
              <p className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                <Mail className="h-4 w-4" />
                {user?.email || "-"}
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            {!editingBudget ? (
              <div className="flex items-center gap-2">
                <span>Monthly Budget: ₹{(user?.monthlyBudget ?? 0).toLocaleString("en-IN")}</span>
                <button
                  type="button"
                  onClick={() => setEditingBudget(true)}
                  className="rounded-lg p-1 transition hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                  aria-label="Edit monthly budget"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="w-28 rounded-lg border border-indigo-200 bg-white px-2 py-1 text-sm font-semibold text-slate-900 focus-ring dark:border-indigo-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => void saveBudget()}
                  disabled={savingBudget}
                  className="rounded-lg p-1 transition hover:bg-emerald-100 disabled:opacity-60 dark:hover:bg-emerald-900/30"
                  aria-label="Save monthly budget"
                >
                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBudgetInput(String(user?.monthlyBudget ?? 0));
                    setEditingBudget(false);
                  }}
                  disabled={savingBudget}
                  className="rounded-lg p-1 transition hover:bg-red-100 disabled:opacity-60 dark:hover:bg-red-900/30"
                  aria-label="Cancel editing monthly budget"
                >
                  <X className="h-4 w-4 text-red-600 dark:text-red-300" />
                </button>
              </div>
            )}
          </div>
        </div>
        {editingAvatar && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Profile picture URL</p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                value={avatarInput}
                onChange={(e) => setAvatarInput(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus-ring dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void saveAvatar()}
                  disabled={savingAvatar}
                  className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarInput(user?.profileImage || "");
                    setEditingAvatar(false);
                  }}
                  disabled={savingAvatar}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ProfilePage;
