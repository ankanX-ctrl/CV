import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { TEMPLATE_LIST } from "@/constants/templates";
import { createResumeSchema } from "@/utils/validators";
import { cn } from "@/utils/cn";
import { Check } from "lucide-react";

export default function CreateResumeModal({
  open,
  onClose,
  onCreate,
  defaultTemplate = "modern",
  loading = false,
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createResumeSchema),
    defaultValues: {
      title: "",
      templateId: defaultTemplate,
    },
  });

  const selectedTemplate = watch("templateId");

  useEffect(() => {
    if (open) {
      reset({ title: "", templateId: defaultTemplate });
    }
  }, [open, defaultTemplate, reset]);

  const submit = handleSubmit((values) => onCreate(values));

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title="Create a new resume"
      description="Give your resume a clear title and choose a starting template. You can switch templates anytime."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit} loading={loading}>
            Create resume
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <Input
          label="Resume title"
          placeholder="e.g., Senior Frontend Engineer — Stripe"
          autoFocus
          error={errors.title?.message}
          {...register("title")}
        />

        <div className="space-y-2">
          <label className="block text-xs font-medium text-ink-secondary">
            Select template
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TEMPLATE_LIST.map((tpl) => {
              const active = selectedTemplate === tpl.slug;
              return (
                <button
                  key={tpl.slug}
                  type="button"
                  onClick={() => setValue("templateId", tpl.slug, { shouldValidate: true })}
                  className={cn(
                    "relative flex items-start gap-3 rounded-xl border p-3 text-left transition-all btn-focus",
                    active
                      ? "border-brand-500 bg-brand-50/60 dark:bg-brand-500/10 ring-1 ring-brand-500/30"
                      : "border-line bg-surface-elevated hover:border-line-strong"
                  )}
                >
                  <span
                    className="h-8 w-8 rounded-lg shrink-0 flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: tpl.accent }}
                  >
                    {active ? <Check className="h-4 w-4" /> : tpl.name[0]}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">{tpl.name}</p>
                    <p className="text-[11px] text-ink-muted line-clamp-2 mt-0.5">
                      {tpl.tags.join(" · ")}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
