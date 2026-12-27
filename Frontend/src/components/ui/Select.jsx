import { forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/utils/cn";

const Select = forwardRef(
  (
    {
      className,
      wrapperClassName,
      label,
      error,
      hint,
      options = [],
      placeholder,
      required,
      id,
      children,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name;

    return (
      <div className={cn("w-full space-y-1.5", wrapperClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium text-ink-secondary"
          >
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={inputId}
            className={cn(
              "w-full h-10 appearance-none rounded-lg border bg-surface-elevated pl-3 pr-9 text-sm text-ink transition-colors duration-150",
              "focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500",
              "disabled:opacity-60 disabled:cursor-not-allowed",
              error
                ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-line hover:border-line-strong",
              className
            )}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {children ||
              options.map((opt) => {
                const value = typeof opt === "string" ? opt : opt.value;
                const text = typeof opt === "string" ? opt : opt.label;
                return (
                  <option key={value} value={value}>
                    {text}
                  </option>
                );
              })}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        </div>

        {error ? (
          <p className="text-xs text-rose-500 font-medium">{error}</p>
        ) : hint ? (
          <p className="text-xs text-ink-muted">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
