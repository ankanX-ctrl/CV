import { cn } from "@/utils/cn";

const badgeVariants = {
  neutral: "bg-surface-muted text-ink-secondary border-line",
  brand:
    "bg-brand-50 text-brand-700 border-brand-200/70 dark:bg-brand-500/15 dark:text-brand-300 dark:border-brand-500/25",
  success:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
  warning:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  danger:
    "bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
  violet:
    "bg-violet-50 text-violet-700 border-violet-200/70 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/25",
};

export default function Badge({ variant = "neutral", className, children, dot = false }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        badgeVariants[variant] || badgeVariants.neutral,
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "success" && "bg-emerald-500",
            variant === "warning" && "bg-amber-500",
            variant === "danger" && "bg-rose-500",
            variant === "brand" && "bg-brand-500",
            variant === "violet" && "bg-violet-500",
            variant === "neutral" && "bg-ink-muted"
          )}
        />
      )}
      {children}
    </span>
  );
}
