import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Download,
  Edit3,
  FileText,
  Minus,
  Palette,
  Plus,
  Printer,
} from "lucide-react";
import { toast } from "sonner";
import { resumeService } from "@/services/resume.service";
import { exportService } from "@/services/export.service";
import ResumeRenderer from "@/components/templates/ResumeRenderer";
import Button from "@/components/ui/Button";
import ThemeToggle from "@/components/common/ThemeToggle";
import LoadingScreen from "@/components/common/LoadingScreen";
import { ACCENT_PRESETS, TEMPLATE_LIST } from "@/constants/templates";
import { getApiErrorMessage } from "@/utils/format";
import { cn } from "@/utils/cn";

export default function ResumePreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [switchingTemplate, setSwitchingTemplate] = useState(false);
  const [exporting, setExporting] = useState("");
  const [zoom, setZoom] = useState(0.85);
  const [accentColor, setAccentColor] = useState(null);

  useEffect(() => {
    let active = true;
    resumeService
      .getById(id)
      .then((res) => {
        if (active) setResume(res.resume);
      })
      .catch((error) => {
        toast.error(getApiErrorMessage(error, "Resume not found"));
        navigate("/dashboard", { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, navigate]);

  // Adjust default zoom on small screens
  useEffect(() => {
    const calc = () => {
      if (window.innerWidth < 640) setZoom(0.42);
      else if (window.innerWidth < 1024) setZoom(0.72);
      else setZoom(0.9);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  const handleSwitchTemplate = async (slug) => {
    if (!resume || resume.templateId === slug) return;
    setSwitchingTemplate(true);
    try {
      const res = await resumeService.update(resume._id, { templateId: slug });
      setResume(res.resume);
      setAccentColor(null);
      toast.success(`Switched to ${slug} template`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to switch template"));
    } finally {
      setSwitchingTemplate(false);
    }
  };

  const handleExport = async (type) => {
    if (!resume) return;
    setExporting(type);
    const toastId = toast.loading(`Generating ${type.toUpperCase()}...`);
    try {
      if (type === "pdf") {
        await exportService.downloadPDF(resume._id, resume.title);
      } else {
        await exportService.downloadDOCX(resume._id, resume.title);
      }
      toast.success(`${type.toUpperCase()} downloaded`, { id: toastId });
    } catch (error) {
      toast.error(getApiErrorMessage(error, `Failed to export ${type.toUpperCase()}`), {
        id: toastId,
      });
    } finally {
      setExporting("");
    }
  };

  if (loading || !resume) {
    return <LoadingScreen message="Preparing A4 preview..." />;
  }

  return (
    <div className="min-h-screen bg-surface-muted flex flex-col">
      {/* Toolbar */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface-elevated/90 backdrop-blur-xl px-4 sm:px-6 py-3 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/dashboard"
              className="p-2 -ml-1 rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-ink truncate">
                {resume.title || "Untitled Resume"}
              </h1>
              <p className="text-[11px] text-ink-muted">A4 Preview · 210 × 297 mm</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/resumes/${resume._id}/edit`}>
              <Button variant="secondary" size="sm" leftIcon={<Edit3 className="h-3.5 w-3.5" />}>
                Edit
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Printer className="h-3.5 w-3.5" />}
              onClick={() => window.print()}
            >
              Print
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={exporting === "docx"}
              leftIcon={<FileText className="h-3.5 w-3.5" />}
              onClick={() => handleExport("docx")}
            >
              DOCX
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={exporting === "pdf"}
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => handleExport("pdf")}
            >
              PDF
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Sub-toolbar: Template switcher + Accent + Zoom */}
      <div className="border-b border-line bg-surface-elevated/60 px-4 sm:px-6 py-2.5 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {TEMPLATE_LIST.map((tpl) => {
              const active = resume.templateId === tpl.slug;
              return (
                <button
                  key={tpl.slug}
                  type="button"
                  disabled={switchingTemplate}
                  onClick={() => handleSwitchTemplate(tpl.slug)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                  )}
                >
                  {tpl.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            {/* Accent Color Preview */}
            <div className="hidden sm:flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5 text-ink-muted mr-0.5" />
              {ACCENT_PRESETS.slice(0, 6).map((preset) => {
                const active = accentColor === preset.value;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={`Preview accent: ${preset.label}`}
                    onClick={() => setAccentColor(preset.value)}
                    className={cn(
                      "h-5 w-5 rounded-full flex items-center justify-center transition-transform hover:scale-110",
                      active && "ring-2 ring-offset-1 ring-ink ring-offset-surface"
                    )}
                    style={{
                      backgroundColor:
                        preset.value ||
                        TEMPLATE_LIST.find((t) => t.slug === resume.templateId)?.accent ||
                        "#2563eb",
                    }}
                  >
                    {active && <Check className="h-3 w-3 text-white" />}
                  </button>
                );
              })}
            </div>

            {/* Zoom */}
            <div className="flex items-center gap-1 rounded-lg border border-line bg-surface-elevated px-1 py-0.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))}
                className="p-1 rounded text-ink-muted hover:text-ink"
                aria-label="Zoom out"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-[11px] font-mono text-ink-secondary w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
                className="p-1 rounded text-ink-muted hover:text-ink"
                aria-label="Zoom in"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Centered A4 Paper Stage */}
      <main className="flex-1 overflow-auto p-4 sm:p-10 flex justify-center print-only-root">
        <div
          className="origin-top shadow-paper rounded-sm overflow-hidden bg-white print-only-root"
          style={{ width: 794 * zoom }}
        >
          <div
            className="origin-top-left print-only-root"
            style={{
              width: 794,
              transform: `scale(${zoom})`,
              marginBottom: -(1123 * (1 - zoom)),
            }}
          >
            <ResumeRenderer resume={resume} accentColor={accentColor} />
          </div>
        </div>
      </main>
    </div>
  );
}
