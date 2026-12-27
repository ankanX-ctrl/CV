import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

const variants = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm shadow-brand-600/20 border border-brand-600/80 dark:bg-brand-500 dark:hover:bg-brand-600 dark:border-brand-400/30",
  secondary:
    "bg-surface-elevated text-ink border border-line hover:bg-surface-muted hover:border-line-strong shadow-sm",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-surface-muted hover:text-ink border border-transparent",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 border border-rose-600/80 shadow-sm shadow-rose-600/20",
  soft:
    "bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-200/70 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25 dark:border-brand-500/25",
  outline:
    "bg-transparent text-ink border border-line-strong hover:bg-surface-muted",
  dark:
    "bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shadow-sm border border-transparent",
};

const sizes = {
  xs: "h-7 px-2.5 text-xs gap-1.5 rounded-md",
  sm: "h-8 px-3 text-xs font-medium gap-1.5 rounded-lg",
  md: "h-10 py-2 px-4 text-sm font-medium gap-2 rounded-lg",
  lg: "h-11 px-5 text-sm font-semibold gap-2 rounded-xl",
  xl: "h-12 px-6 text-base font-semibold gap-2.5 rounded-xl",
  icon: "h-9 w-9 rounded-lg justify-center",
  "icon-sm": "h-8 w-8 rounded-lg justify-center",
  "icon-xs": "h-7 w-7 rounded-md justify-center",
};

const Button = forwardRef(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-150 btn-focus select-none",
          "disabled:opacity-55 disabled:pointer-events-none",
          variants[variant] || variants.primary,
          sizes[size] || sizes.md,
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        ) : leftIcon ? (
          <span className="shrink-0 inline-flex">{leftIcon}</span>
        ) : null}
        {children}
        {!loading && rightIcon ? (
          <span className="shrink-0 inline-flex">{rightIcon}</span>
        ) : null}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
