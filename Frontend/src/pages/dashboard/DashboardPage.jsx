import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  FileEdit,
  FilePlus2,
  FileText,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { dashboardService } from "@/services/dashboard.service";
import { resumeService } from "@/services/resume.service";
import { exportService } from "@/services/export.service";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { ResumeCardSkeleton, StatCardSkeleton } from "@/components/ui/Skeleton";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ResumeCard from "@/components/dashboard/ResumeCard";
import CreateResumeModal from "@/components/dashboard/CreateResumeModal";
import RenameResumeModal from "@/components/dashboard/RenameResumeModal";
import { TEMPLATE_LIST, TEMPLATE_META } from "@/constants/templates";
import { formatRelativeTime, getApiErrorMessage } from "@/utils/format";
import { cn } from "@/utils/cn";

export default function DashboardPage() {
  const { user, aiUsage, refreshAIUsage } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [stats, setStats] = useState({ totalResumes: 0, draftResumes: 0, completedResumes: 0 });
  const [recentResumes, setRecentResumes] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [creatingSample, setCreatingSample] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [templateFilter, setTemplateFilter] = useState("all");
  const [sortBy, setSortBy] = useState("updated");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, resumesRes] = await Promise.all([
        dashboardService.getStats(),
        resumeService.getAll(),
      ]);
      if (statsRes?.stats) setStats(statsRes.stats);
      if (Array.isArray(statsRes?.recentResumes)) setRecentResumes(statsRes.recentResumes);
      if (Array.isArray(resumesRes?.resumes)) setResumes(resumesRes.resumes);
      refreshAIUsage();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load dashboard data"));
    } finally {
      setLoading(false);
    }
  }, [refreshAIUsage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Honor sidebar ?create=true trigger
  useEffect(() => {
    if (searchParams.get("create") === "true") {
      setCreateOpen(true);
      searchParams.delete("create");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const syncStatsFromResumes = useCallback((list) => {
    const draft = list.filter((r) => r.status === "draft").length;
    const completed = list.filter((r) => r.status === "completed").length;
    setStats({
      totalResumes: list.length,
      draftResumes: draft,
      completedResumes: completed,
    });
    const sorted = [...list].sort(
      (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
    );
    setRecentResumes(sorted.slice(0, 5));
  }, []);

  const handleCreate = async (values) => {
    setCreating(true);
    try {
      const data = await resumeService.create(values);
      toast.success("Resume created");
      setCreateOpen(false);
      navigate(`/resumes/${data.resume._id}/edit`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to create resume"));
    } finally {
      setCreating(false);
    }
  };

  const handleCreateSample = async () => {
    setCreatingSample(true);
    try {
      const data = await resumeService.createSample();
      toast.success(data?.message || "Sample resume is ready");
      await loadData();
      if (data?.resume?._id) {
        navigate(`/resumes/${data.resume._id}/edit`);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to create sample resume"));
    } finally {
      setCreatingSample(false);
    }
  };

  const handleRename = async (id, title) => {
    setRenaming(true);
    try {
      const data = await resumeService.rename(id, title);
      setResumes((prev) => {
        const next = prev.map((r) => (r._id === id ? data.resume : r));
        syncStatsFromResumes(next);
        return next;
      });
      toast.success("Resume renamed");
      setRenameTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to rename resume"));
    } finally {
      setRenaming(false);
    }
  };

  const handleDuplicate = async (resume) => {
    const toastId = toast.loading("Duplicating resume...");
    try {
      const data = await resumeService.duplicate(resume._id);
      setResumes((prev) => {
        const next = [data.resume, ...prev];
        syncStatsFromResumes(next);
        return next;
      });
      toast.success("Resume duplicated", { id: toastId });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to duplicate resume"), { id: toastId });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await resumeService.remove(deleteTarget._id);
      setResumes((prev) => {
        const next = prev.filter((r) => r._id !== deleteTarget._id);
        syncStatsFromResumes(next);
        return next;
      });
      toast.success("Resume deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete resume"));
    } finally {
      setDeleting(false);
    }
  };

  const handleExportPDF = async (resume) => {
    const toastId = toast.loading("Generating PDF...");
    try {
      await exportService.downloadPDF(resume._id, resume.title);
      toast.success("PDF downloaded", { id: toastId });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to export PDF"), { id: toastId });
    }
  };

  const handleExportDOCX = async (resume) => {
    const toastId = toast.loading("Generating DOCX...");
    try {
      await exportService.downloadDOCX(resume._id, resume.title);
      toast.success("DOCX downloaded", { id: toastId });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to export DOCX"), { id: toastId });
    }
  };

  const handleCardAction = (resume, action) => {
    if (action === "open") navigate(`/resumes/${resume._id}/edit`);
    else if (action === "preview") navigate(`/resumes/${resume._id}/preview`);
    else if (action === "rename") setRenameTarget(resume);
  };

  const filteredResumes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return resumes
      .filter((r) => {
        if (statusFilter !== "all" && r.status !== statusFilter) return false;
        if (templateFilter !== "all" && r.templateId !== templateFilter) return false;
        if (query) {
          const haystack = `${r.title || ""} ${r.personalInfo?.fullName || ""} ${
            r.templateId || ""
          }`.toLowerCase();
          return haystack.includes(query);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "title") return (a.title || "").localeCompare(b.title || "");
        if (sortBy === "created")
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      });
  }, [resumes, search, statusFilter, templateFilter, sortBy]);

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || "there";

  const STAT_CARDS = [
    {
      label: "Total Resumes",
      value: stats.totalResumes,
      sub: "Across all templates",
      icon: FileText,
      color: "text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/15",
    },
    {
      label: "Draft Resumes",
      value: stats.draftResumes,
      sub: "In progress & editable",
      icon: FileEdit,
      color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15",
    },
    {
      label: "Completed Resumes",
      value: stats.completedResumes,
      sub: "Ready to export & share",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15",
    },
    {
      label: "AI Generations",
      value: aiUsage?.totalRequests ?? 0,
      sub: "Total assistant calls",
      icon: Sparkles,
      color: "text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/15",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage your resumes, refine drafts with AI, and export job-ready documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            loading={creatingSample}
            onClick={handleCreateSample}
            leftIcon={<Sparkles className="h-4 w-4 text-brand-500" />}
          >
            Sample Resume
          </Button>
          <Button
            variant="primary"
            onClick={() => setCreateOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Resume
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : STAT_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className="rounded-xl border border-line bg-surface-elevated p-5 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-ink-muted">
                      {card.label}
                    </span>
                    <span
                      className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                        card.color
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-ink">
                    {card.value}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-muted">{card.sub}</p>
                </motion.div>
              );
            })}
      </div>

      {/* Recent Resumes Strip */}
      {!loading && recentResumes.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            <Clock className="h-3.5 w-3.5" />
            <span>Recent activity</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {recentResumes.map((item) => {
              const tpl = TEMPLATE_META[item.templateId] || TEMPLATE_META.modern;
              return (
                <Link
                  key={item._id}
                  to={`/resumes/${item._id}/edit`}
                  className="rounded-xl border border-line bg-surface-elevated p-3.5 hover:border-brand-500/50 hover:shadow-sm transition-all flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: tpl.accent }}
                    />
                    <Badge
                      variant={item.status === "completed" ? "success" : "warning"}
                      className="text-[10px] px-1.5 py-0"
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-xs font-semibold text-ink truncate">{item.title}</p>
                  <p className="text-[11px] text-ink-muted">
                    {formatRelativeTime(item.updatedAt)}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Filter & Resumes Grid */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-ink">All Resumes</h2>
            <Badge variant="neutral">{filteredResumes.length}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search resumes..."
                className="w-full h-9 rounded-lg border border-line bg-surface-elevated pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>

            <div className="inline-flex rounded-lg border border-line bg-surface-elevated p-0.5">
              {["all", "draft", "completed"].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors",
                    statusFilter === status
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {status}
                </button>
              ))}
            </div>

            <select
              value={templateFilter}
              onChange={(e) => setTemplateFilter(e.target.value)}
              className="h-9 rounded-lg border border-line bg-surface-elevated px-2.5 text-xs text-ink-secondary focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              aria-label="Filter by template"
            >
              <option value="all">All templates</option>
              {TEMPLATE_LIST.map((tpl) => (
                <option key={tpl.slug} value={tpl.slug}>
                  {tpl.name}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 rounded-lg border border-line bg-surface-elevated px-2.5 text-xs text-ink-secondary focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              aria-label="Sort resumes"
            >
              <option value="updated">Recently updated</option>
              <option value="created">Recently created</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <ResumeCardSkeleton key={i} />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <EmptyState
            icon={<FilePlus2 className="h-6 w-6" />}
            title="No resumes yet"
            description="Create a blank resume from scratch or generate a ready-to-edit sample resume to explore the editor."
            action={
              <>
                <Button
                  variant="primary"
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => setCreateOpen(true)}
                >
                  Create your first resume
                </Button>
                <Button
                  variant="secondary"
                  loading={creatingSample}
                  onClick={handleCreateSample}
                >
                  Start from sample
                </Button>
              </>
            }
          />
        ) : filteredResumes.length === 0 ? (
          <EmptyState
            compact
            icon={<Search className="h-5 w-5" />}
            title="No matching resumes"
            description="Try adjusting your search query or status/template filters."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setTemplateFilter("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredResumes.map((resume, idx) => (
              <ResumeCard
                key={resume._id}
                resume={resume}
                index={idx}
                onRename={handleCardAction}
                onDuplicate={handleDuplicate}
                onDelete={(r) => setDeleteTarget(r)}
                onExportPDF={handleExportPDF}
                onExportDOCX={handleExportDOCX}
              />
            ))}
          </div>
        )}
      </section>

      {/* Modals */}
      <CreateResumeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
        loading={creating}
      />

      <RenameResumeModal
        resume={renameTarget}
        onClose={() => setRenameTarget(null)}
        onRename={handleRename}
        loading={renaming}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete resume?"
        description={`"${deleteTarget?.title || "Untitled Resume"}" will be permanently removed. This action cannot be undone.`}
        confirmText="Delete permanently"
      />
    </div>
  );
}
