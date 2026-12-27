import { useState } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/utils/cn";

export default function TagInput({
  label,
  values = [],
  onChange,
  placeholder = "Type and press Enter...",
  hint,
  className,
}) {
  const [draft, setDraft] = useState("");

  const addTags = (raw) => {
    const pieces = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!pieces.length) return;
    const existing = new Set(values.map((v) => v.toLowerCase()));
    const next = [...values];
    for (const p of pieces) {
      if (!existing.has(p.toLowerCase())) {
        next.push(p);
        existing.add(p.toLowerCase());
      }
    }
    onChange(next);
    setDraft("");
  };

  const removeTag = (index) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTags(draft);
    } else if (e.key === "Backspace" && !draft && values.length > 0) {
      removeTag(values.length - 1);
    }
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label className="block text-xs font-medium text-ink-secondary">{label}</label>
      )}
      <div className="min-h-[42px] rounded-lg border border-line bg-surface-elevated p-1.5 flex flex-wrap items-center gap-1.5 focus-within:ring-2 focus-within:ring-brand-500/30 focus-within:border-brand-500 transition-colors">
        {values.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 rounded-md bg-brand-50 text-brand-700 border border-brand-200/60 dark:bg-brand-500/15 dark:text-brand-300 dark:border-brand-500/25 px-2 py-0.5 text-xs font-medium"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(idx)}
              className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
              aria-label={`Remove ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <div className="flex-1 min-w-[140px] flex items-center gap-1">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => draft.trim() && addTags(draft)}
            placeholder={placeholder}
            className="w-full bg-transparent px-1.5 py-1 text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none"
          />
          {draft.trim() && (
            <button
              type="button"
              onClick={() => addTags(draft)}
              className="p-1 rounded-md bg-brand-600 text-white hover:bg-brand-700 shrink-0"
              aria-label="Add item"
            >
              <Plus className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
      {hint && <p className="text-[11px] text-ink-muted">{hint}</p>}
    </div>
  );
}
