import { cn } from "@/utils/cn";

export default function Card({ className, children, interactive = false, ...props }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-surface-elevated shadow-card",
        interactive &&
          "transition-all duration-200 hover:border-line-strong hover:shadow-soft",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
