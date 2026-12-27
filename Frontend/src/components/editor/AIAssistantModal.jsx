import { useEffect, useState } from "react";
import { Check, Loader2, RefreshCw, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import Badge from "@/components/ui/Badge";
import TagInput from "./TagInput";
import { aiService } from "@/services/ai.service";
import { useAuth } from "@/context/AuthContext";
import { EXPERIENCE_LEVELS } from "@/constants/templates";
import { getApiErrorMessage } from "@/utils/format";
import { cn } from "@/utils/cn";

const MODE_META = {
  summary: {
    title: "Generate Professional Summary",
    subtitle: "Create a concise, ATS-friendly summary tailored to your target role.",
    icon: Sparkles,
  },
  experience: {
    title: "Generate Work Experience Bullets",
    subtitle: "Turn raw responsibilities into strong action-verb bullet points.",
    icon: Wand2,
  },
  skills: {
    title: "Suggest Relevant Skills",
    subtitle: "Get categorized skill suggestions based on your target job role.",
    icon: Sparkles,
  },
  project: {
    title: "Generate Project Description",
    subtitle: "Highlight project purpose, key features, and technical stack clearly.",
    icon: Wand2,
  },
  improve: {
    title: "Improve Existing Content",
    subtitle: "Polish grammar, clarity, and impact without inventing facts.",
    icon: Wand2,
  },
};

export default function AIAssistantModal({
  open,
  mode = "summary",
  initialData = {},
  onClose,
  onApply,
}) {
  const { aiUsage, refreshAIUsage } = useAuth();

  // Form states per mode
  const [targetRole, setTargetRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Mid-Level (3-5 years)");
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState("");
  const [experienceCtx, setExperienceCtx] = useState("");

  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [responsibilities, setResponsibilities] = useState("");

  const [projectName, setProjectName] = useState("");
  const [technologies, setTechnologies] = useState([]);
  const [projectDetails, setProjectDetails] = useState("");

  const [improveText, setImproveText] = useState("");
  const [improveSection, setImproveSection] = useState("Summary");

  // Output states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedText, setGeneratedText] = useState("");
  const [generatedSkills, setGeneratedSkills] = useState([]);
  const [selectedSkillKeys, setSelectedSkillKeys] = useState(new Set());

  // Reset form when opening
  useEffect(() => {
    if (!open) return;
    setError("");
    setGeneratedText("");
    setGeneratedSkills([]);
    setSelectedSkillKeys(new Set());

    setTargetRole(initialData.targetRole || "");
    setExperienceLevel(initialData.experienceLevel || "Mid-Level (3-5 years)");
    setSkills(Array.isArray(initialData.skills) ? initialData.skills.slice(0, 30) : []);
    setEducation(initialData.education || "");
    setExperienceCtx(initialData.experience || "");

    setJobTitle(initialData.jobTitle || "");
    setCompany(initialData.company || "");
    setResponsibilities(initialData.responsibilities || "");

    setProjectName(initialData.projectName || "");
    setTechnologies(
      Array.isArray(initialData.technologies) ? initialData.technologies.slice(0, 30) : []
    );
    setProjectDetails(initialData.projectDetails || "");

    setImproveText(initialData.content || "");
    setImproveSection(initialData.section || "Resume Content");
  }, [open, mode, initialData]);

  const meta = MODE_META[mode] || MODE_META.summary;
  const MetaIcon = meta.icon;

  const handleGenerate = async () => {
    setError("");
    setLoading(true);
    try {
      let res;
      if (mode === "summary") {
        if (!targetRole.trim()) {
          setError("Please enter a target role.");
          setLoading(false);
          return;
        }
        if (!skills.length) {
          setError("Please add at least one skill.");
          setLoading(false);
          return;
        }
        res = await aiService.generateSummary({
          targetRole,
          experienceLevel,
          skills,
          education,
          experience: experienceCtx,
        });
        setGeneratedText(String(res.generatedContent || "").trim());
      } else if (mode === "experience") {
        if (!jobTitle.trim() || !responsibilities.trim()) {
          setError("Job title and responsibilities are required.");
          setLoading(false);
          return;
        }
        res = await aiService.generateExperience({
          jobTitle,
          company,
          responsibilities,
          skills,
        });
        setGeneratedText(String(res.generatedContent || "").trim());
      } else if (mode === "skills") {
        if (!targetRole.trim()) {
          setError("Please enter a target role.");
          setLoading(false);
          return;
        }
        res = await aiService.generateSkills({
          targetRole,
          existingSkills: skills,
        });
        const groups = res.generatedContent?.skills || [];
        setGeneratedSkills(groups);
        // Select all suggestions by default
        const allKeys = new Set();
        groups.forEach((g, gi) => {
          (g.items || []).forEach((_, ii) => allKeys.add(`${gi}:${ii}`));
        });
        setSelectedSkillKeys(allKeys);
      } else if (mode === "project") {
        if (!projectName.trim() || !projectDetails.trim()) {
          setError("Project name and details are required.");
          setLoading(false);
          return;
        }
        res = await aiService.generateProject({
          projectName,
          technologies,
          projectDetails,
        });
        setGeneratedText(String(res.generatedContent || "").trim());
      } else if (mode === "improve") {
        if (!improveText.trim()) {
          setError("Please enter the content you want to improve.");
          setLoading(false);
          return;
        }
        res = await aiService.improveContent({
          content: improveText,
          section: improveSection,
        });
        setGeneratedText(String(res.generatedContent || "").trim());
      }

      toast.success(res?.message || "AI content generated");
      refreshAIUsage();
    } catch (err) {
      const msg = getApiErrorMessage(err, "AI generation failed. Please try again.");
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleSkill = (gi, ii) => {
    const key = `${gi}:${ii}`;
    setSelectedSkillKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleApply = () => {
    if (mode === "skills") {
      const selectedGroups = generatedSkills
        .map((group, gi) => ({
          category: group.category,
          items: (group.items || []).filter((_, ii) =>
            selectedSkillKeys.has(`${gi}:${ii}`)
          ),
        }))
        .filter((g) => g.items.length > 0);
      if (!selectedGroups.length) {
        setError("Select at least one skill to apply.");
        return;
      }
      onApply(selectedGroups);
    } else {
      if (!generatedText.trim()) return;
      onApply(generatedText.trim());
    }
    onClose();
  };

  const hasResult =
    mode === "skills" ? generatedSkills.length > 0 : Boolean(generatedText);

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={meta.title}
      description={meta.subtitle}
      size="lg"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-ink-muted">
            <Badge variant="brand">
              <Sparkles className="h-3 w-3" />
              {aiUsage?.totalRequests ?? 0} total AI calls
            </Badge>
            <span className="hidden sm:inline">Limit: 35/hr</span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            {hasResult && (
              <Button
                variant="outline"
                onClick={handleGenerate}
                disabled={loading}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Regenerate
              </Button>
            )}
            {hasResult ? (
              <Button
                variant="primary"
                onClick={handleApply}
                leftIcon={<Check className="h-4 w-4" />}
              >
                Apply to Resume
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleGenerate}
                loading={loading}
                leftIcon={<MetaIcon className="h-4 w-4" />}
              >
                Generate with AI
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Mode-specific inputs */}
        {mode === "summary" && (
          <div className="space-y-3.5">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <Input
                label="Target Role"
                required
                placeholder="e.g., Full-Stack Software Engineer"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
              />
              <Select
                label="Experience Level"
                options={EXPERIENCE_LEVELS}
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              />
            </div>
            <TagInput
              label="Key Skills (required)"
              values={skills}
              onChange={setSkills}
              placeholder="React, Node.js, MongoDB..."
              hint="Press Enter or comma to add each skill (max 30)."
            />
            <div className="grid sm:grid-cols-2 gap-3.5">
              <Input
                label="Education context (optional)"
                placeholder="e.g., B.Tech Computer Science"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
              />
              <Input
                label="Experience highlight (optional)"
                placeholder="e.g., 2 yrs building SaaS dashboards"
                value={experienceCtx}
                onChange={(e) => setExperienceCtx(e.target.value)}
              />
            </div>
          </div>
        )}

        {mode === "experience" && (
          <div className="space-y-3.5">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <Input
                label="Job Title"
                required
                placeholder="e.g., Software Development Intern"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
              <Input
                label="Company (optional)"
                placeholder="e.g., Acme Corp"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
            <Textarea
              label="Responsibilities & rough notes"
              required
              rows={4}
              placeholder="Describe what you actually built, owned, or fixed..."
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
            />
            <TagInput
              label="Relevant Skills (optional)"
              values={skills}
              onChange={setSkills}
              placeholder="JavaScript, REST APIs, Git..."
            />
          </div>
        )}

        {mode === "skills" && (
          <div className="space-y-3.5">
            <Input
              label="Target Role"
              required
              placeholder="e.g., Backend Engineer (Node.js)"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            />
            <TagInput
              label="Existing Skills (optional — AI avoids duplicates)"
              values={skills}
              onChange={setSkills}
              placeholder="Already listed skills..."
            />
          </div>
        )}

        {mode === "project" && (
          <div className="space-y-3.5">
            <Input
              label="Project Name"
              required
              placeholder="e.g., AI Resume Builder"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
            <TagInput
              label="Technologies Used (optional)"
              values={technologies}
              onChange={setTechnologies}
              placeholder="React, Express, MongoDB..."
            />
            <Textarea
              label="Project Details"
              required
              rows={4}
              placeholder="What does the project do, what features did you implement, and what problems does it solve?"
              value={projectDetails}
              onChange={(e) => setProjectDetails(e.target.value)}
            />
          </div>
        )}

        {mode === "improve" && (
          <div className="space-y-3.5">
            <Input
              label="Section Name"
              required
              value={improveSection}
              onChange={(e) => setImproveSection(e.target.value)}
              placeholder="Summary, Experience, Project..."
            />
            <Textarea
              label="Original Content"
              required
              rows={4}
              placeholder="Paste the text you want the AI to sharpen..."
              value={improveText}
              onChange={(e) => setImproveText(e.target.value)}
            />
          </div>
        )}

        {/* Loading Shimmer */}
        {loading && (
          <div className="rounded-xl border border-brand-200/70 dark:border-brand-500/25 bg-brand-50/50 dark:bg-brand-500/10 p-5 flex items-center gap-3">
            <Loader2 className="h-5 w-5 text-brand-600 dark:text-brand-400 animate-spin shrink-0" />
            <div>
              <p className="text-xs font-semibold text-ink">
                Generating tailored content with AI...
              </p>
              <p className="text-[11px] text-ink-muted">
                This usually takes a few seconds. Please keep this dialog open.
              </p>
            </div>
          </div>
        )}

        {/* Generated Result — Editable before apply */}
        {!loading && mode !== "skills" && generatedText && (
          <div className="space-y-2 pt-2 border-t border-line">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
                <Sparkles className="h-3.5 w-3.5" />
                Generated draft (editable before applying)
              </span>
              <span className="text-[11px] text-ink-muted">
                {generatedText.length} chars
              </span>
            </div>
            <Textarea
              rows={6}
              value={generatedText}
              onChange={(e) => setGeneratedText(e.target.value)}
              className="border-brand-300 dark:border-brand-500/40 bg-brand-50/20 dark:bg-brand-500/5"
            />
          </div>
        )}

        {/* Generated Skills — Selectable chips */}
        {!loading && mode === "skills" && generatedSkills.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-line">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              Select the skills you want to add ({selectedSkillKeys.size} selected)
            </p>
            <div className="space-y-3">
              {generatedSkills.map((group, gi) => (
                <div
                  key={`${group.category}-${gi}`}
                  className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-2"
                >
                  <p className="text-xs font-semibold text-ink">{group.category}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(group.items || []).map((item, ii) => {
                      const active = selectedSkillKeys.has(`${gi}:${ii}`);
                      return (
                        <button
                          key={`${item}-${ii}`}
                          type="button"
                          onClick={() => toggleSkill(gi, ii)}
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
                            active
                              ? "bg-brand-600 text-white border-brand-600"
                              : "bg-surface-elevated text-ink-secondary border-line hover:border-line-strong"
                          )}
                        >
                          {active && <Check className="h-3 w-3" />}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
