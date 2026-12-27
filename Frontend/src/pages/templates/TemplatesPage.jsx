import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Eye, Info, Palette, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useTemplates } from "@/hooks/useTemplates";
import { resumeService } from "@/services/resume.service";
import ResumeThumbnail from "@/components/templates/ResumeThumbnail";
import ResumeRenderer from "@/components/templates/ResumeRenderer";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import { ACCENT_PRESETS } from "@/constants/templates";
import { SHOWCASE_RESUME } from "@/utils/samplePreviewResume";
import { getApiErrorMessage } from "@/utils/format";
import { cn } from "@/utils/cn";

export default function TemplatesPage() {
  const navigate = useNavigate();
  const { templates, loading, usingFallback } = useTemplates();
  const [category, setCategory] = useState("all");
  const [resumes, setResumes] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [targetResumeId, setTargetResumeId] = useState("");
  const [accentColor, setAccentColor] = useState(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    resumeService
      .getAll()
      .then((res) => {
        const list = res.resumes || [];
        setResumes(list);
        if (list.length > 0) setTargetResumeId(list[0]._id);
      })
      .catch(() => null);
  }, []);

  const filtered = templates.filter(
    (t) => category === "all" || t.category === category
  );

  const selectedResumeObj =
    resumes.find((r) => r._id === targetResumeId) || SHOWCASE_RESUME;

  const handleApplyToResume = async () => {
    if (!selectedTemplate || !targetResumeId) return;
    setApplying(true);
    try {
      await resumeService.update(targetResumeId, {
        templateId: selectedTemplate.slug,
      });
      toast.success(`Applied "${selectedTemplate.name}" template`);
      setSelectedTemplate(null);
      navigate(`/resumes/${targetResumeId}/edit`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to apply template"));
    } finally {
      setApplying(false);
    }
  };

  const handleCreateWithTemplate = async (slug, name) => {
    setApplying(true);
    try {
      const res = await resumeService.create({
        title: `${name} Resume`,
        templateId: slug,
      });
      toast.success(`Created resume with ${name} template`);
      navigate(`/resumes/${res.resume._id}/edit`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to create resume"));
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Resume Templates
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Choose from five backend-supported A4 templates engineered for clarity and ATS compatibility.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-line bg-surface-elevated p-0.5 self-start sm:self-auto">
          {[
            { id: "all", label: "All" },
            { id: "professional", label: "Professional" },
            { id: "minimal", label: "Minimal" },
            { id: "creative", label: "Creative" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                category === tab.id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {usingFallback && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <p>
            Templates could not be loaded from the database (run{" "}
            <code className="font-mono font-semibold">npm run seed:templates</code> in{" "}
            <code className="font-mono">Backend</code> if empty). Showing the five matching built-in template previews.
          </p>
        </div>
      )}

      {/* Templates Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-line bg-surface-elevated p-4 space-y-3">
              <Skeleton className="aspect-[210/270] w-full rounded-xl" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl, idx) => (
            <motion.div
              key={tpl.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
              className="group rounded-2xl border border-line bg-surface-elevated overflow-hidden hover:border-brand-500/50 hover:shadow-soft transition-all flex flex-col"
            >
              <div
                onClick={() => {
                  setSelectedTemplate(tpl);
                  setAccentColor(null);
                }}
                className="relative p-5 bg-surface-muted/60 border-b border-line cursor-pointer"
              >
                <div className="mx-auto max-w-[230px] rounded-md overflow-hidden shadow-paper ring-1 ring-slate-900/10 transition-transform duration-300 group-hover:scale-[1.02]">
                  <ResumeThumbnail resume={SHOWCASE_RESUME} templateId={tpl.slug} />
                </div>
                <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 text-white px-3.5 py-2 text-xs font-medium shadow-lg">
                    <Eye className="h-3.5 w-3.5" />
                    Live preview
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-ink">{tpl.name}</h3>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {(tpl.tags || [tpl.category]).map((tag) => (
                        <Badge key={tag} variant="neutral" className="text-[10px]">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <span
                    className="h-4 w-4 rounded-full border-2 border-white dark:border-slate-800 shadow-sm shrink-0 mt-1"
                    style={{ backgroundColor: tpl.accent }}
                  />
                </div>

                <p className="mt-3 text-xs text-ink-muted leading-relaxed flex-1">
                  {tpl.description}
                </p>

                <div className="mt-5 flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedTemplate(tpl);
                      setAccentColor(null);
                    }}
                  >
                    Preview & Apply
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                    onClick={() => handleCreateWithTemplate(tpl.slug, tpl.name)}
                    loading={applying}
                  >
                    Use New
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Clearly separated Roadmap Notice for AI-generated templates */}
      <div className="rounded-2xl border border-dashed border-line-strong bg-surface-subtle/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-brand-500" />
            <h3 className="text-sm font-semibold text-ink">AI-Generated Custom Templates</h3>
            <Badge variant="warning">Not in current backend</Badge>
          </div>
          <p className="text-xs text-ink-muted max-w-2xl">
            Automated layout generation via AI is not yet supported by the backend API.
            The five templates above are fully supported across live preview, PDF export, and DOCX export.
          </p>
        </div>
      </div>

      {/* Live Preview & Customization Modal */}
      <Modal
        open={Boolean(selectedTemplate)}
        onClose={() => setSelectedTemplate(null)}
        size="full"
        title={selectedTemplate ? `${selectedTemplate.name} Template Preview` : ""}
        description={selectedTemplate?.description}
        footer={
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-ink-muted">
              Note: PDF & DOCX exports use the backend&apos;s default template accent color.
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setSelectedTemplate(null)}>
                Close
              </Button>
              {resumes.length > 0 && targetResumeId && (
                <Button
                  variant="primary"
                  loading={applying}
                  onClick={handleApplyToResume}
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Apply to Selected Resume
                </Button>
              )}
              <Button
                variant={resumes.length > 0 ? "soft" : "primary"}
                loading={applying}
                onClick={() =>
                  handleCreateWithTemplate(selectedTemplate.slug, selectedTemplate.name)
                }
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Create New Resume
              </Button>
            </div>
          </div>
        }
      >
        {selectedTemplate && (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Controls */}
            <div className="lg:col-span-4 space-y-5">
              {resumes.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-ink-secondary">
                    Preview with your resume
                  </label>
                  <select
                    value={targetResumeId}
                    onChange={(e) => setTargetResumeId(e.target.value)}
                    className="w-full h-10 rounded-lg border border-line bg-surface-elevated px-3 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  >
                    <option value="">Sample Preview (Elena Vance)</option>
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                  <Palette className="h-3.5 w-3.5" />
                  Accent Preview
                </p>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_PRESETS.map((preset) => {
                    const active = accentColor === preset.value;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAccentColor(preset.value)}
                        title={preset.label}
                        className={cn(
                          "h-8 w-8 rounded-full border-2 transition-transform hover:scale-105 flex items-center justify-center",
                          active
                            ? "border-ink scale-110"
                            : "border-transparent ring-1 ring-line"
                        )}
                        style={{
                          backgroundColor: preset.value || selectedTemplate.accent,
                        }}
                      >
                        {active && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-2">
                <p className="text-xs font-semibold text-ink">Switch template</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {templates.map((t) => (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() => setSelectedTemplate(t)}
                      className={cn(
                        "px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left transition-colors",
                        selectedTemplate.slug === t.slug
                          ? "bg-brand-600 text-white border-brand-600"
                          : "bg-surface-elevated text-ink-secondary border-line hover:border-line-strong"
                      )}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Preview */}
            <div className="lg:col-span-8 rounded-xl bg-surface-muted/70 border border-line p-4 sm:p-6 overflow-auto max-h-[65vh] flex justify-center">
              <div className="origin-top shadow-paper rounded-sm bg-white" style={{ width: 516 }}>
                <div
                  className="origin-top-left"
                  style={{ width: 794, transform: "scale(0.65)", marginBottom: -393 }}
                >
                  <ResumeRenderer
                    resume={selectedResumeObj}
                    templateId={selectedTemplate.slug}
                    accentColor={accentColor}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
