import { cn } from "../../lib/cn";

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-700/60", className)} />
);

export const CardSkeleton = () => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-700/80 dark:bg-slate-900/80">
    <Skeleton className="mb-4 h-4 w-1/3" />
    <Skeleton className="h-10 w-full" />
  </div>
);
