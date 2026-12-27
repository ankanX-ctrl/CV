import { Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";

export default function Logo({ className, showWordmark = true, size = "md" }) {
  const iconBox =
    size === "sm"
      ? "h-7 w-7 rounded-lg"
      : size === "lg"
      ? "h-10 w-10 rounded-xl"
      : "h-8 w-8 rounded-lg";

  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const textSize = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center bg-gradient-to-br from-brand-500 via-brand-600 to-violet-600 text-white shadow-sm shadow-brand-600/25 shrink-0",
          iconBox
        )}
      >
        <Sparkles className={iconSize} strokeWidth={2.2} />
      </span>
      {showWordmark && (
        <span className={cn("font-display font-bold tracking-tight text-ink", textSize)}>
          Resume<span className="text-brand-600 dark:text-brand-400">AI</span>
        </span>
      )}
    </span>
  );
}
