import { forwardRef } from "react";
import { cn } from "@/utils/cn";

const Textarea = forwardRef(
  (
    {
      className,
      wrapperClassName,
      label,
      labelRight,
      error,
      hint,
      rows = 4,
      required,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name;

    return (
      <div className={cn("w-full space-y-1.5", wrapperClassName)}>
        {(label || labelRight) && (
          <div className="flex items-center justify-between gap-2">
            {label && (
              <label
                htmlFor={inputId}
                className="block text-xs font-medium text-ink-secondary"
              >
                {label}
                {required && <span className="text-rose-500 ml-0.5">*</span>}
              </label>
            )}
            {labelRight}
          </div>
        )}

        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          className={cn(
            "w-full rounded-lg border bg-surface-elevated px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 resize-y leading-relaxed",
            "focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500",
            "disabled:opacity-60 disabled:cursor-not-allowed",
            error
              ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
              : "border-line hover:border-line-strong",
            className
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />

        {error ? (
          <p className="text-xs text-rose-500 font-medium">{error}</p>
        ) : hint ? (
          <p className="text-xs text-ink-muted">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;
