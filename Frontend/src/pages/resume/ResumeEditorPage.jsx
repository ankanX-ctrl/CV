import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Edit3,
  Eye,
  FileText,
  Loader2,
  Minus,
  Plus,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { resumeService } from "@/services/resume.service";
import { exportService } from "@/services/export.service";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Dropdown, { DropdownItem } from "@/components/ui/Dropdown";
import ThemeToggle from "@/components/common/ThemeToggle";
import LoadingScreen from "@/components/common/LoadingScreen";
import ResumeRenderer from "@/components/templates/ResumeRenderer";
import AIAssistantModal from "@/components/editor/AIAssistantModal";
import {
  CertificationsSection,
  CustomSectionsEditor,
  EducationSection,
  ExperienceSection,
  LanguagesSection,
  PersonalInfoSection,
  ProfileImageSection,
  ProjectsSection,
  SkillsSection,
  SocialLinksSection,
  SummarySection,
} from "@/components/editor/SectionForms";
import { EDITOR_SECTIONS, TEMPLATE_LIST } from "@/constants/templates";
import {
  calculateResumeCompleteness,
  formatRelativeTime,
  getApiErrorMessage,
} from "@/utils/format";
import { cn } from "@/utils/cn";

export default function ResumeEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const [activeSection, setActiveSection] = useState("personal");
  const [mobileView, setMobileView] = useState("edit");
  const [zoom, setZoom] = useState(0.68);
  const [exporting, setExporting] = useState("");

  // AI Assistant Modal state
  const [aiModal, setAiModal] = useState({ open: false, mode: "summary", data: {} });

  const previewWrapRef = useRef(null);

  // Load resume from backend
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await resumeService.getById(id);
        if (!active) return;
        setResume(res.resume);
        setLastSavedAt(res.resume?.updatedAt || new Date().toISOString());
        setIsDirty(false);
      } catch (error) {
        if (!active) return;
        toast.error(getApiErrorMessage(error, "Resume not found"));
        navigate("/dashboard", { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, navigate]);

  // Fit preview scale smoothly on resize
  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
    const fit = () => {
      const avail = el.clientWidth - 48;
      if (avail > 0) {
        setZoom(Math.min(0.82, Math.max(0.4, avail / 794)));
      }
    };
    fit();
    const obs = new ResizeObserver(fit);
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading, mobileView]);

  // Warn user before leaving with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handlePatch = useCallback((patch) => {
    setResume((prev) => (prev ? { ...prev, ...patch } : prev));
    setIsDirty(true);
  }, []);

  const handleSave = useCallback(
    async (overridePatch = {}, successMsg = "Changes saved") => {
      if (!resume) return;
      setSaving(true);
      try {
        const payload = { ...resume, ...overridePatch };
        const res = await resumeService.update(resume._id, payload);
        setResume(res.resume);
        setIsDirty(false);
        setLastSavedAt(res.resume?.updatedAt || new Date().toISOString());
        toast.success(successMsg);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Failed to save changes"));
      } finally {
        setSaving(false);
      }
    },
    [resume]
  );

  // Ctrl/Cmd + S shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving && resume) handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saving, resume, handleSave]);

  const handleOpenAI = useCallback((mode, data = {}) => {
    setAiModal({ open: true, mode, data });
  }, []);

  const handleApplyAI = useCallback(
    (result) => {
      const { mode, data } = aiModal;

      if (mode === "summary") {
        handlePatch({ summary: result });
        toast.success("AI summary applied");
      } else if (mode === "experience" && typeof data.index === "number") {
        const nextExp = [...(resume.experience || [])];
        if (nextExp[data.index]) {
          nextExp[data.index] = {
            ...nextExp[data.index],
            description: result,
          };
          handlePatch({ experience: nextExp });
          toast.success("Experience bullets applied");
        }
      } else if (mode === "skills" && Array.isArray(result)) {
        const existing = [...(resume.skills || [])];
        for (const newGroup of result) {
          const foundIdx = existing.findIndex(
            (g) => g.category?.toLowerCase() === newGroup.category?.toLowerCase()
          );
          if (foundIdx >= 0) {
            const mergedSet = new Set(
              (existing[foundIdx].items || []).map((i) => i.toLowerCase())
            );
            const items = [...(existing[foundIdx].items || [])];
            for (const item of newGroup.items || []) {
              if (!mergedSet.has(item.toLowerCase())) {
                items.push(item);
                mergedSet.add(item.toLowerCase());
              }
            }
            existing[foundIdx] = { ...existing[foundIdx], items };
          } else {
            existing.push(newGroup);
          }
        }
        handlePatch({ skills: existing });
        toast.success("Suggested skills added");
      } else if (mode === "project" && typeof data.index === "number") {
        const nextProj = [...(resume.projects || [])];
        if (nextProj[data.index]) {
          nextProj[data.index] = {
            ...nextProj[data.index],
            description: result,
          };
          handlePatch({ projects: nextProj });
          toast.success("Project description applied");
        }
      } else if (mode === "improve") {
        if (data.targetType === "experience" && typeof data.index === "number") {
          const next = [...(resume.experience || [])];
          if (next[data.index]) {
            next[data.index] = { ...next[data.index], description: result };
            handlePatch({ experience: next });
          }
        } else if (data.targetType === "project" && typeof data.index === "number") {
          const next = [...(resume.projects || [])];
          if (next[data.index]) {
            next[data.index] = { ...next[data.index], description: result };
            handlePatch({ projects: next });
          }
        } else if (data.targetType === "custom" && typeof data.index === "number") {
          const next = [...(resume.customSections || [])];
          if (next[data.index]) {
            next[data.index] = { ...next[data.index], content: result };
            handlePatch({ customSections: next });
          }
        } else {
          handlePatch({ summary: result });
        }
        toast.success("Improved content applied");
      }
    },
    [aiModal, resume, handlePatch]
  );

  const handleExport = async (type) => {
    if (!resume) return;
    setExporting(type);
    const toastId = toast.loading(
      isDirty ? `Saving & generating ${type.toUpperCase()}...` : `Generating ${type.toUpperCase()}...`
    );
    try {
      if (isDirty) {
        await resumeService.update(resume._id, resume);
        setIsDirty(false);
      }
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
    return <LoadingScreen message="Loading resume editor..." />;
  }

  const sectionIndex = EDITOR_SECTIONS.findIndex((s) => s.id === activeSection);
  const completeness = calculateResumeCompleteness(resume);

  const renderSection = () => {
    switch (activeSection) {
      case "personal":
        return (
          <PersonalInfoSection
            resume={resume}
            onChange={handlePatch}
            onSourceFileUploaded={(file) =>
              setResume((prev) => ({ ...prev, sourceFile: file }))
            }
          />
        );
      case "image":
        return <ProfileImageSection resume={resume} onChange={handlePatch} />;
      case "summary":
        return (
          <SummarySection
            resume={resume}
            onChange={handlePatch}
            onOpenAI={handleOpenAI}
          />
        );
      case "experience":
        return (
          <ExperienceSection
            resume={resume}
            onChange={handlePatch}
            onOpenAI={handleOpenAI}
          />
        );
      case "education":
        return <EducationSection resume={resume} onChange={handlePatch} />;
      case "skills":
        return (
          <SkillsSection
            resume={resume}
            onChange={handlePatch}
            onOpenAI={handleOpenAI}
          />
        );
      case "projects":
        return (
          <ProjectsSection
            resume={resume}
            onChange={handlePatch}
            onOpenAI={handleOpenAI}
          />
        );
      case "certifications":
        return <CertificationsSection resume={resume} onChange={handlePatch} />;
      case "social":
        return <SocialLinksSection resume={resume} onChange={handlePatch} />;
      case "languages":
        return <LanguagesSection resume={resume} onChange={handlePatch} />;
      case "custom":
        return (
          <CustomSectionsEditor
            resume={resume}
            onChange={handlePatch}
            onOpenAI={handleOpenAI}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-surface overflow-hidden">
      {/* Sticky Editor Header */}
      <header className="h-16 border-b border-line bg-surface-elevated px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Link
            to="/dashboard"
            className="p-2 -ml-1 rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors shrink-0"
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0 flex-1 max-w-xs">
            <input
              type="text"
              value={resume.title || ""}
              onChange={(e) => handlePatch({ title: e.target.value })}
              placeholder="Untitled Resume"
              className="w-full bg-transparent text-sm font-semibold text-ink focus:outline-none focus:bg-surface-muted px-2 py-1 -ml-2 rounded-md truncate"
              aria-label="Resume title"
            />
            <div className="flex items-center gap-2 text-[10.5px] text-ink-muted -mt-0.5">
              {saving ? (
                <span className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </span>
              ) : isDirty ? (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Unsaved changes
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3 w-3" />
                  Saved
                </span>
              )}
              <span className="hidden sm:inline">· {completeness}% complete</span>
              {lastSavedAt && !isDirty && !saving && (
                <span className="hidden md:inline">
                  · {formatRelativeTime(lastSavedAt)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center Status Toggle (Desktop) */}
        <div className="hidden xl:flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const nextStatus = resume.status === "completed" ? "draft" : "completed";
              handleSave(
                { status: nextStatus },
                nextStatus === "completed" ? "Marked as completed" : "Moved to draft"
              );
            }}
            className="btn-focus rounded-full"
          >
            <Badge
              variant={resume.status === "completed" ? "success" : "warning"}
              dot
              className="cursor-pointer py-1 px-3"
            >
              {resume.status === "completed" ? "Completed" : "Draft"}
            </Badge>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="soft"
            size="sm"
            className="hidden sm:inline-flex"
            leftIcon={<Sparkles className="h-3.5 w-3.5" />}
            onClick={() =>
              handleOpenAI("summary", {
                targetRole: resume.title !== "Untitled Resume" ? resume.title : "",
                skills: (resume.skills || []).flatMap((g) => g.items || []),
              })
            }
          >
            AI Assist
          </Button>

          <Dropdown
            align="right"
            widthClass="w-44"
            trigger={
              <Button
                variant="secondary"
                size="sm"
                loading={Boolean(exporting)}
                leftIcon={<Download className="h-3.5 w-3.5" />}
                rightIcon={<ChevronDown className="h-3 w-3 opacity-60" />}
              >
                <span className="hidden sm:inline">Export</span>
              </Button>
            }
          >
            <DropdownItem
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={() => handleExport("pdf")}
            >
              Download PDF
            </DropdownItem>
            <DropdownItem
              icon={<FileText className="h-3.5 w-3.5" />}
              onClick={() => handleExport("docx")}
            >
              Download DOCX
            </DropdownItem>
            <DropdownItem
              icon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => navigate(`/resumes/${resume._id}/preview`)}
            >
              Full preview & print
            </DropdownItem>
          </Dropdown>

          <Button
            variant={resume.status === "draft" ? "secondary" : "primary"}
            size="sm"
            className="hidden md:inline-flex"
            loading={saving}
            onClick={() => handleSave({ status: "draft" }, "Draft saved")}
          >
            Save Draft
          </Button>

          <Button
            variant="primary"
            size="sm"
            loading={saving}
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={() => handleSave({}, "Resume saved")}
          >
            <span className="hidden sm:inline">Save</span>
          </Button>

          <ThemeToggle className="hidden sm:inline-flex" />
        </div>
      </header>

      {/* Mobile Edit / Preview Switcher */}
      <div className="lg:hidden border-b border-line bg-surface-elevated px-4 py-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex-1 grid grid-cols-2 rounded-lg border border-line bg-surface-muted p-0.5">
          <button
            type="button"
            onClick={() => setMobileView("edit")}
            className={cn(
              "py-1.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors",
              mobileView === "edit"
                ? "bg-surface-elevated text-ink shadow-sm"
                : "text-ink-muted"
            )}
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileView("preview")}
            className={cn(
              "py-1.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors",
              mobileView === "preview"
                ? "bg-surface-elevated text-ink shadow-sm"
                : "text-ink-muted"
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>
        <ThemeToggle />
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Form Editor */}
        <div
          className={cn(
            "w-full lg:w-[50%] xl:w-[46%] flex flex-col border-r border-line bg-surface overflow-hidden",
            mobileView !== "edit" && "hidden lg:flex"
          )}
        >
          {/* Section Navigation Pills */}
          <div className="border-b border-line bg-surface-elevated/80 px-3 sm:px-5 py-2.5 overflow-x-auto shrink-0">
            <div className="flex items-center gap-1.5 min-w-max">
              {EDITOR_SECTIONS.map((sec) => {
                const active = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap btn-focus",
                      active
                        ? "bg-brand-600 text-white shadow-sm"
                        : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                    )}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {renderSection()}

            {/* Section Prev / Next Controls */}
            <div className="flex items-center justify-between gap-3 pt-2 pb-6">
              <Button
                variant="secondary"
                size="sm"
                disabled={sectionIndex <= 0}
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
                onClick={() =>
                  setActiveSection(EDITOR_SECTIONS[Math.max(0, sectionIndex - 1)].id)
                }
              >
                Previous
              </Button>

              {sectionIndex < EDITOR_SECTIONS.length - 1 ? (
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => setActiveSection(EDITOR_SECTIONS[sectionIndex + 1].id)}
                >
                  Next: {EDITOR_SECTIONS[sectionIndex + 1].label}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  loading={saving}
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  onClick={() =>
                    handleSave({ status: "completed" }, "Resume marked as completed!")
                  }
                >
                  Mark Completed
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live A4 Preview */}
        <div
          className={cn(
            "flex-1 flex flex-col bg-surface-muted/70 overflow-hidden",
            mobileView !== "preview" && "hidden lg:flex"
          )}
        >
          {/* Preview Controls Bar */}
          <div className="h-12 border-b border-line bg-surface-elevated/90 px-4 flex items-center justify-between gap-3 shrink-0 overflow-x-auto">
            <div className="flex items-center gap-1 min-w-max">
              {TEMPLATE_LIST.map((tpl) => (
                <button
                  key={tpl.slug}
                  type="button"
                  onClick={() => handlePatch({ templateId: tpl.slug })}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap",
                    resume.templateId === tpl.slug
                      ? "bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-500/15 dark:text-brand-300 dark:border-brand-500/30"
                      : "text-ink-muted hover:text-ink hover:bg-surface-muted border border-transparent"
                  )}
                >
                  {tpl.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))}
                className="p-1 rounded-md text-ink-muted hover:text-ink hover:bg-surface-muted"
                aria-label="Zoom out"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-[11px] font-mono text-ink-secondary w-10 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                className="p-1 rounded-md text-ink-muted hover:text-ink hover:bg-surface-muted"
                aria-label="Zoom in"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <Link
                to={`/resumes/${resume._id}/preview`}
                className="ml-2 p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-surface-muted"
                title="Open full preview"
                aria-label="Open full preview"
              >
                <Eye className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Scrollable Scaled A4 Paper */}
          <div ref={previewWrapRef} className="flex-1 overflow-auto p-6 flex justify-center">
            <div
              className="origin-top shadow-paper rounded-sm overflow-hidden bg-white transition-transform duration-150"
              style={{
                width: 794 * zoom,
                height: "fit-content",
              }}
            >
              <div
                className="origin-top-left"
                style={{
                  width: 794,
                  transform: `scale(${zoom})`,
                  marginBottom: -(1123 * (1 - zoom)),
                }}
              >
                <ResumeRenderer resume={resume} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant Modal */}
      <AIAssistantModal
        open={aiModal.open}
        mode={aiModal.mode}
        initialData={aiModal.data}
        onClose={() => setAiModal((prev) => ({ ...prev, open: false }))}
        onApply={handleApplyAI}
      />
    </div>
  );
}
