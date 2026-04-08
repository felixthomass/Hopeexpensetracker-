import { motion } from "framer-motion";
import { IndianRupee, PiggyBank, TrendingDown, Wallet } from "lucide-react";

interface Props {
  totalBalance: number;
  totalExpenses: number;
  monthlySpending: number;
  savings: number;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export const StatCards = ({ totalBalance, totalExpenses, monthlySpending, savings }: Props) => {
  const cards = [
    {
      title: "Total Balance",
      value: `₹${totalBalance.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
      icon: Wallet,
      gradient: "from-indigo-600 via-blue-600 to-cyan-500",
    },
    {
      title: "Total Expenses",
      value: `₹${totalExpenses.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
      icon: IndianRupee,
      gradient: "from-violet-600 to-indigo-700",
    },
    {
      title: "Monthly Spending",
      value: `₹${monthlySpending.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
      icon: TrendingDown,
      gradient: "from-blue-600 to-indigo-600",
    },
    {
      title: "Savings",
      value: `₹${Math.max(0, savings).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
      icon: PiggyBank,
      gradient: "from-emerald-500 to-teal-600",
    },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c, i) => (
        <motion.div
          key={c.title}
          variants={item}
          transition={{ delay: i * 0.05 }}
          whileHover={{ scale: 1.02, y: -2 }}
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${c.gradient} p-6 text-white shadow-soft-lg`}
        >
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-white/80">{c.title}</p>
              <p className="mt-2 text-2xl font-bold tracking-tight">{c.value}</p>
            </div>
            <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm">
              <c.icon className="h-6 w-6" />
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};
