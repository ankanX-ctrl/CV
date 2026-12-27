import { useRef, useState } from "react";
import {
  ExternalLink,
  FileUp,
  Github,
  ImagePlus,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import TagInput from "./TagInput";
import { EMPLOYMENT_TYPES, SOCIAL_PLATFORMS } from "@/constants/templates";
import { uploadService } from "@/services/upload.service";
import { useAuth } from "@/context/AuthContext";
import { formatFileSize, getApiErrorMessage } from "@/utils/format";

function SectionCard({ title, subtitle, action, children }) {
  return (
    <div className="rounded-2xl border border-line bg-surface-elevated p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function PersonalInfoSection({ resume, onChange, onSourceFileUploaded }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const pi = resume.personalInfo || {};

  const updateField = (field, value) => {
    onChange({
      personalInfo: {
        ...pi,
        [field]: value,
      },
    });
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be under 5MB");
      return;
    }
    setUploading(true);
    setProgress(0);
    try {
      const data = await uploadService.uploadResumeFile(file, resume._id, (evt) => {
        if (evt.total) setProgress(Math.round((evt.loaded / evt.total) * 100));
      });
      toast.success("Reference resume uploaded");
      onSourceFileUploaded?.(data.file);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to upload resume file"));
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title="Personal Information"
        subtitle="Core contact details displayed at the top of your resume."
      >
        <div className="grid sm:grid-cols-2 gap-3.5">
          <Input
            label="Full Name"
            placeholder="Alex Morgan"
            value={pi.fullName || ""}
            onChange={(e) => updateField("fullName", e.target.value)}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="alex@example.com"
            value={pi.email || ""}
            onChange={(e) => updateField("email", e.target.value)}
          />
          <Input
            label="Phone Number"
            placeholder="+1 (555) 123-4567"
            value={pi.phone || ""}
            onChange={(e) => updateField("phone", e.target.value)}
          />
          <Input
            label="Location"
            placeholder="San Francisco, CA"
            value={pi.location || ""}
            onChange={(e) => updateField("location", e.target.value)}
          />
          <Input
            label="Personal Website / Portfolio"
            placeholder="https://alexmorgan.dev"
            wrapperClassName="sm:col-span-2"
            value={pi.website || ""}
            onChange={(e) => updateField("website", e.target.value)}
          />
        </div>
      </SectionCard>

      {/* Existing Resume Reference Upload */}
      <SectionCard
        title="Reference Resume File (Optional)"
        subtitle="Attach an existing PDF or DOCX resume (max 5MB) to store alongside this draft."
      >
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line-strong bg-surface-subtle/60 p-4">
          <div className="min-w-0">
            {resume.sourceFile?.url ? (
              <div className="space-y-0.5">
                <a
                  href={resume.sourceFile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
                >
                  {resume.sourceFile.originalName || "Attached resume file"}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <p className="text-[11px] text-ink-muted">
                  {formatFileSize(resume.sourceFile.size)}
                </p>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                No file attached. Upload a PDF or DOCX for safekeeping.
              </p>
            )}
            {uploading && (
              <div className="mt-2 w-48 h-1.5 rounded-full bg-surface-muted overflow-hidden">
                <div
                  className="h-full bg-brand-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>

          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleResumeUpload}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="sm"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
              leftIcon={<FileUp className="h-3.5 w-3.5" />}
            >
              {resume.sourceFile?.url ? "Replace file" : "Upload PDF/DOCX"}
            </Button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

export function ProfileImageSection({ resume, onChange }) {
  const { user, updateUserAvatar } = useAuth();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const pi = resume.personalInfo || {};

  const updateImage = (url) => {
    onChange({
      personalInfo: {
        ...pi,
        profileImage: url,
      },
    });
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }
    setUploading(true);
    try {
      const data = await uploadService.uploadProfileImage(file);
      const url = data?.file?.url;
      if (url) {
        updateUserAvatar(url);
        updateImage(url);
        toast.success("Image uploaded and applied to resume");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to upload image"));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <SectionCard
      title="Profile Image"
      subtitle="Optional headshot shown in Modern, Professional, Creative, and Executive templates."
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="h-24 w-24 rounded-2xl border border-line bg-surface-muted overflow-hidden flex items-center justify-center shrink-0">
          {pi.profileImage ? (
            <img
              src={pi.profileImage}
              alt="Resume profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-7 w-7 text-ink-muted" />
          )}
        </div>

        <div className="flex-1 space-y-3 w-full">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleUpload}
              className="hidden"
            />
            <Button
              size="sm"
              variant="primary"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
              leftIcon={<ImagePlus className="h-3.5 w-3.5" />}
            >
              Upload photo
            </Button>
            {user?.avatar && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => updateImage(user.avatar)}
                leftIcon={<UserCheck className="h-3.5 w-3.5" />}
              >
                Use account avatar
              </Button>
            )}
            {pi.profileImage && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => updateImage("")}
                className="text-rose-600 dark:text-rose-400"
              >
                Remove
              </Button>
            )}
          </div>

          <Input
            label="Or paste an image URL"
            placeholder="https://..."
            value={pi.profileImage || ""}
            onChange={(e) => updateImage(e.target.value)}
            hint="Supported uploads: JPG, PNG, or WebP up to 5MB. Pasted URLs must be public HTTPS PNG/JPEG or Cloudinary image URLs to appear in DOCX exports."
          />
        </div>
      </div>
    </SectionCard>
  );
}

export function SummarySection({ resume, onChange, onOpenAI }) {
  return (
    <SectionCard
      title="Professional Summary"
      subtitle="A sharp 2–4 sentence overview highlighting your strengths and career focus."
      action={
        <div className="flex items-center gap-2">
          {resume.summary?.trim() && (
            <Button
              size="xs"
              variant="secondary"
              leftIcon={<Wand2 className="h-3 w-3" />}
              onClick={() =>
                onOpenAI("improve", {
                  content: resume.summary,
                  section: "Professional Summary",
                })
              }
            >
              Improve
            </Button>
          )}
          <Button
            size="xs"
            variant="soft"
            leftIcon={<Sparkles className="h-3 w-3" />}
            onClick={() => {
              const allSkills = (resume.skills || []).flatMap((g) => g.items || []);
              const eduStr = resume.education?.[0]
                ? `${resume.education[0].degree || ""} ${resume.education[0].fieldOfStudy || ""}`.trim()
                : "";
              const expStr = resume.experience?.[0]
                ? `${resume.experience[0].position || ""} at ${resume.experience[0].company || ""}`.trim()
                : "";
              onOpenAI("summary", {
                targetRole: resume.title !== "Untitled Resume" ? resume.title : "",
                skills: allSkills,
                education: eduStr,
                experience: expStr,
              });
            }}
          >
            Generate with AI
          </Button>
        </div>
      }
    >
      <Textarea
        rows={6}
        placeholder="Results-driven software engineer passionate about crafting reliable, accessible web applications..."
        value={resume.summary || ""}
        onChange={(e) => onChange({ summary: e.target.value })}
        hint={`${(resume.summary || "").trim().split(/\s+/).filter(Boolean).length} words · Aim for 50–80 words for best impact.`}
      />
    </SectionCard>
  );
}

export function ExperienceSection({ resume, onChange, onOpenAI }) {
  const list = resume.experience || [];

  const updateItem = (idx, patch) => {
    const next = list.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChange({ experience: next });
  };

  const addItem = () => {
    onChange({
      experience: [
        ...list,
        {
          company: "",
          position: "",
          location: "",
          employmentType: "Full-time",
          startDate: "",
          endDate: "",
          currentlyWorking: false,
          description: "",
          achievements: [],
        },
      ],
    });
  };

  const removeItem = (idx) => {
    onChange({ experience: list.filter((_, i) => i !== idx) });
  };

  return (
    <SectionCard
      title="Work Experience"
      subtitle="Add roles in reverse-chronological order starting with your most recent."
      action={
        <Button size="xs" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addItem}>
          Add role
        </Button>
      }
    >
      {list.length === 0 ? (
        <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-xl">
          No work experience added yet. Click &quot;Add role&quot; to begin.
        </p>
      ) : (
        <div className="space-y-4">
          {list.map((item, idx) => (
            <div
              key={item._id || idx}
              className="rounded-xl border border-line bg-surface-subtle/60 p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  {item.position || item.company || `Experience #${idx + 1}`}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="xs"
                    variant="soft"
                    leftIcon={<Sparkles className="h-3 w-3" />}
                    onClick={() => {
                      const allSkills = (resume.skills || []).flatMap((g) => g.items || []);
                      onOpenAI("experience", {
                        index: idx,
                        jobTitle: item.position || "",
                        company: item.company || "",
                        responsibilities: item.description || "",
                        skills: allSkills,
                      });
                    }}
                  >
                    AI Bullets
                  </Button>
                  {item.description?.trim() && (
                    <Button
                      size="xs"
                      variant="secondary"
                      leftIcon={<Wand2 className="h-3 w-3" />}
                      onClick={() =>
                        onOpenAI("improve", {
                          targetType: "experience",
                          index: idx,
                          content: item.description,
                          section: `Experience (${item.position || "Role"})`,
                        })
                      }
                    >
                      Improve
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1.5 rounded-md text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    aria-label="Remove experience"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  label="Job Title / Position"
                  placeholder="Senior Software Engineer"
                  value={item.position || ""}
                  onChange={(e) => updateItem(idx, { position: e.target.value })}
                />
                <Input
                  label="Company"
                  placeholder="Acme Technologies"
                  value={item.company || ""}
                  onChange={(e) => updateItem(idx, { company: e.target.value })}
                />
                <Input
                  label="Location"
                  placeholder="Remote / New York, NY"
                  value={item.location || ""}
                  onChange={(e) => updateItem(idx, { location: e.target.value })}
                />
                <Select
                  label="Employment Type"
                  options={EMPLOYMENT_TYPES}
                  value={item.employmentType || "Full-time"}
                  onChange={(e) => updateItem(idx, { employmentType: e.target.value })}
                />
                <Input
                  label="Start Date"
                  placeholder="2023-01 or 2023"
                  value={item.startDate || ""}
                  onChange={(e) => updateItem(idx, { startDate: e.target.value })}
                />
                <div className="space-y-1.5">
                  <Input
                    label="End Date"
                    placeholder={item.currentlyWorking ? "Present" : "2025-06 or 2025"}
                    disabled={Boolean(item.currentlyWorking)}
                    value={item.currentlyWorking ? "" : item.endDate || ""}
                    onChange={(e) => updateItem(idx, { endDate: e.target.value })}
                  />
                  <label className="inline-flex items-center gap-2 text-[11px] text-ink-secondary cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(item.currentlyWorking)}
                      onChange={(e) =>
                        updateItem(idx, {
                          currentlyWorking: e.target.checked,
                          endDate: e.target.checked ? "" : item.endDate,
                        })
                      }
                      className="rounded border-line-strong text-brand-600 focus:ring-brand-500"
                    />
                    I currently work here
                  </label>
                </div>
              </div>

              <Textarea
                label="Description / Responsibilities"
                rows={3}
                placeholder="Summarize what you owned and built in this role..."
                value={item.description || ""}
                onChange={(e) => updateItem(idx, { description: e.target.value })}
              />

              <TagInput
                label="Key Achievements (Bullet points)"
                values={item.achievements || []}
                onChange={(vals) => updateItem(idx, { achievements: vals })}
                placeholder="Add an achievement and press Enter..."
                hint="Each item renders as a bullet point on your resume."
              />
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function EducationSection({ resume, onChange }) {
  const list = resume.education || [];

  const updateItem = (idx, patch) => {
    onChange({ education: list.map((item, i) => (i === idx ? { ...item, ...patch } : item)) });
  };

  const addItem = () => {
    onChange({
      education: [
        ...list,
        {
          institution: "",
          degree: "",
          fieldOfStudy: "",
          startDate: "",
          endDate: "",
          grade: "",
          description: "",
        },
      ],
    });
  };

  return (
    <SectionCard
      title="Education"
      subtitle="Degrees, universities, and relevant academic achievements."
      action={
        <Button size="xs" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addItem}>
          Add education
        </Button>
      }
    >
      {list.length === 0 ? (
        <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-xl">
          No education entries yet.
        </p>
      ) : (
        <div className="space-y-4">
          {list.map((item, idx) => (
            <div
              key={item._id || idx}
              className="rounded-xl border border-line bg-surface-subtle/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  {item.degree || item.institution || `Education #${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => onChange({ education: list.filter((_, i) => i !== idx) })}
                  className="p-1.5 rounded-md text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  aria-label="Remove education"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  label="Institution"
                  placeholder="University of Washington"
                  value={item.institution || ""}
                  onChange={(e) => updateItem(idx, { institution: e.target.value })}
                />
                <Input
                  label="Degree"
                  placeholder="Bachelor of Technology"
                  value={item.degree || ""}
                  onChange={(e) => updateItem(idx, { degree: e.target.value })}
                />
                <Input
                  label="Field of Study"
                  placeholder="Computer Science"
                  value={item.fieldOfStudy || ""}
                  onChange={(e) => updateItem(idx, { fieldOfStudy: e.target.value })}
                />
                <Input
                  label="Grade / GPA"
                  placeholder="3.9 GPA / 8.8 CGPA"
                  value={item.grade || ""}
                  onChange={(e) => updateItem(idx, { grade: e.target.value })}
                />
                <Input
                  label="Start Year / Date"
                  placeholder="2020"
                  value={item.startDate || ""}
                  onChange={(e) => updateItem(idx, { startDate: e.target.value })}
                />
                <Input
                  label="End Year / Date"
                  placeholder="2024"
                  value={item.endDate || ""}
                  onChange={(e) => updateItem(idx, { endDate: e.target.value })}
                />
              </div>

              <Textarea
                label="Details (optional)"
                rows={2}
                placeholder="Coursework, honors, thesis..."
                value={item.description || ""}
                onChange={(e) => updateItem(idx, { description: e.target.value })}
              />
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function SkillsSection({ resume, onChange, onOpenAI }) {
  const list = resume.skills || [];

  const updateGroup = (idx, patch) => {
    onChange({ skills: list.map((g, i) => (i === idx ? { ...g, ...patch } : g)) });
  };

  const addGroup = () => {
    onChange({
      skills: [...list, { category: "Technical Skills", items: [] }],
    });
  };

  return (
    <SectionCard
      title="Skills"
      subtitle="Organize technical and soft skills into clean categories."
      action={
        <div className="flex items-center gap-2">
          <Button
            size="xs"
            variant="soft"
            leftIcon={<Sparkles className="h-3 w-3" />}
            onClick={() =>
              onOpenAI("skills", {
                targetRole: resume.title !== "Untitled Resume" ? resume.title : "",
                skills: list.flatMap((g) => g.items || []),
              })
            }
          >
            Suggest with AI
          </Button>
          <Button size="xs" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addGroup}>
            Add group
          </Button>
        </div>
      }
    >
      {list.length === 0 ? (
        <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-xl">
          No skill groups yet. Add a group or let AI suggest skills for your role.
        </p>
      ) : (
        <div className="space-y-3.5">
          {list.map((group, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-line bg-surface-subtle/60 p-4 space-y-3"
            >
              <div className="flex items-end gap-2.5">
                <Input
                  label="Category Name"
                  placeholder="Programming Languages"
                  value={group.category || ""}
                  onChange={(e) => updateGroup(idx, { category: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onChange({ skills: list.filter((_, i) => i !== idx) })}
                  className="mb-1 p-2 rounded-lg text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  aria-label="Remove skill category"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <TagInput
                label="Skills in this category"
                values={group.items || []}
                onChange={(items) => updateGroup(idx, { items })}
                placeholder="Type skill & press Enter..."
              />
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function ProjectsSection({ resume, onChange, onOpenAI }) {
  const list = resume.projects || [];

  const updateItem = (idx, patch) => {
    onChange({ projects: list.map((p, i) => (i === idx ? { ...p, ...patch } : p)) });
  };

  const addItem = () => {
    onChange({
      projects: [
        ...list,
        {
          name: "",
          description: "",
          technologies: [],
          githubLink: "",
          liveLink: "",
          startDate: "",
          endDate: "",
        },
      ],
    });
  };

  return (
    <SectionCard
      title="Projects"
      subtitle="Showcase shipped software, research, or portfolio work with GitHub and live URLs."
      action={
        <Button size="xs" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addItem}>
          Add project
        </Button>
      }
    >
      {list.length === 0 ? (
        <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-xl">
          No projects added yet.
        </p>
      ) : (
        <div className="space-y-4">
          {list.map((proj, idx) => (
            <div
              key={proj._id || idx}
              className="rounded-xl border border-line bg-surface-subtle/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  {proj.name || `Project #${idx + 1}`}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="xs"
                    variant="soft"
                    leftIcon={<Sparkles className="h-3 w-3" />}
                    onClick={() =>
                      onOpenAI("project", {
                        index: idx,
                        projectName: proj.name || "",
                        technologies: proj.technologies || [],
                        projectDetails: proj.description || "",
                      })
                    }
                  >
                    AI Write
                  </Button>
                  {proj.description?.trim() && (
                    <Button
                      size="xs"
                      variant="secondary"
                      leftIcon={<Wand2 className="h-3 w-3" />}
                      onClick={() =>
                        onOpenAI("improve", {
                          targetType: "project",
                          index: idx,
                          content: proj.description,
                          section: `Project (${proj.name || "Project"})`,
                        })
                      }
                    >
                      Improve
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => onChange({ projects: list.filter((_, i) => i !== idx) })}
                    className="p-1.5 rounded-md text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    aria-label="Remove project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <Input
                label="Project Name"
                placeholder="AI Resume Builder"
                value={proj.name || ""}
                onChange={(e) => updateItem(idx, { name: e.target.value })}
              />

              <Textarea
                label="Description"
                rows={3}
                placeholder="Explain purpose, architecture, and key features..."
                value={proj.description || ""}
                onChange={(e) => updateItem(idx, { description: e.target.value })}
              />

              <TagInput
                label="Technologies"
                values={proj.technologies || []}
                onChange={(technologies) => updateItem(idx, { technologies })}
                placeholder="React, Node.js, MongoDB..."
              />

              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  label="GitHub Link"
                  placeholder="https://github.com/username/repo"
                  leftIcon={<Github className="h-3.5 w-3.5" />}
                  value={proj.githubLink || ""}
                  onChange={(e) => updateItem(idx, { githubLink: e.target.value })}
                />
                <Input
                  label="Live Demo Link"
                  placeholder="https://myproject.app"
                  leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                  value={proj.liveLink || ""}
                  onChange={(e) => updateItem(idx, { liveLink: e.target.value })}
                />
                <Input
                  label="Start Date (optional)"
                  placeholder="2025-01"
                  value={proj.startDate || ""}
                  onChange={(e) => updateItem(idx, { startDate: e.target.value })}
                />
                <Input
                  label="End Date (optional)"
                  placeholder="2025-04"
                  value={proj.endDate || ""}
                  onChange={(e) => updateItem(idx, { endDate: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function CertificationsSection({ resume, onChange }) {
  const list = resume.certifications || [];

  const updateItem = (idx, patch) => {
    onChange({ certifications: list.map((c, i) => (i === idx ? { ...c, ...patch } : c)) });
  };

  const addItem = () => {
    onChange({
      certifications: [
        ...list,
        { name: "", organization: "", issueDate: "", credentialUrl: "" },
      ],
    });
  };

  return (
    <SectionCard
      title="Certifications"
      subtitle="Licenses, courses, and professional credentials."
      action={
        <Button size="xs" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addItem}>
          Add certification
        </Button>
      }
    >
      {list.length === 0 ? (
        <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-xl">
          No certifications added yet.
        </p>
      ) : (
        <div className="space-y-3.5">
          {list.map((cert, idx) => (
            <div
              key={cert._id || idx}
              className="rounded-xl border border-line bg-surface-subtle/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">
                  {cert.name || `Certification #${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => onChange({ certifications: list.filter((_, i) => i !== idx) })}
                  className="p-1.5 rounded-md text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  aria-label="Remove certification"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  label="Certification Name"
                  placeholder="AWS Solutions Architect"
                  value={cert.name || ""}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                />
                <Input
                  label="Issuing Organization"
                  placeholder="Amazon Web Services"
                  value={cert.organization || ""}
                  onChange={(e) => updateItem(idx, { organization: e.target.value })}
                />
                <Input
                  label="Issue Date"
                  placeholder="2025-02"
                  value={cert.issueDate || ""}
                  onChange={(e) => updateItem(idx, { issueDate: e.target.value })}
                />
                <Input
                  label="Credential URL"
                  placeholder="https://..."
                  value={cert.credentialUrl || ""}
                  onChange={(e) => updateItem(idx, { credentialUrl: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function SocialLinksSection({ resume, onChange }) {
  const list = resume.socialLinks || [];

  const updateItem = (idx, patch) => {
    onChange({ socialLinks: list.map((s, i) => (i === idx ? { ...s, ...patch } : s)) });
  };

  const addItem = () => {
    onChange({ socialLinks: [...list, { platform: "LinkedIn", url: "" }] });
  };

  return (
    <SectionCard
      title="Social Media Links"
      subtitle="Add links to your LinkedIn, GitHub, portfolio, or other profiles."
      action={
        <Button size="xs" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addItem}>
          Add link
        </Button>
      }
    >
      {list.length === 0 ? (
        <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-xl">
          No social links added yet.
        </p>
      ) : (
        <div className="space-y-3">
          {list.map((link, idx) => (
            <div key={idx} className="grid sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-4">
                <Select
                  label={idx === 0 ? "Platform" : undefined}
                  options={SOCIAL_PLATFORMS}
                  value={link.platform || "LinkedIn"}
                  onChange={(e) => updateItem(idx, { platform: e.target.value })}
                />
              </div>
              <div className="sm:col-span-7">
                <Input
                  label={idx === 0 ? "Profile URL" : undefined}
                  placeholder="https://linkedin.com/in/username"
                  value={link.url || ""}
                  onChange={(e) => updateItem(idx, { url: e.target.value })}
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => onChange({ socialLinks: list.filter((_, i) => i !== idx) })}
                  className="h-10 w-10 rounded-lg flex items-center justify-center text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  aria-label="Remove social link"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function LanguagesSection({ resume, onChange }) {
  return (
    <SectionCard
      title="Languages"
      subtitle="List languages you speak or write, optionally with proficiency."
    >
      <TagInput
        label="Languages"
        values={resume.languages || []}
        onChange={(languages) => onChange({ languages })}
        placeholder="e.g., English (Native), Spanish (B2)..."
        hint="Press Enter or comma after each language."
      />
    </SectionCard>
  );
}

export function CustomSectionsEditor({ resume, onChange, onOpenAI }) {
  const list = resume.customSections || [];

  const updateItem = (idx, patch) => {
    onChange({
      customSections: list.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  };

  const addItem = () => {
    onChange({ customSections: [...list, { title: "", content: "" }] });
  };

  return (
    <SectionCard
      title="Custom Sections"
      subtitle="Add volunteer work, publications, awards, hobbies, or anything unique."
      action={
        <Button size="xs" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addItem}>
          Add section
        </Button>
      }
    >
      {list.length === 0 ? (
        <p className="text-xs text-ink-muted py-4 text-center border border-dashed border-line rounded-xl">
          No custom sections yet.
        </p>
      ) : (
        <div className="space-y-4">
          {list.map((sec, idx) => (
            <div
              key={sec._id || idx}
              className="rounded-xl border border-line bg-surface-subtle/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  {sec.title || `Custom Section #${idx + 1}`}
                </span>
                <div className="flex items-center gap-1.5">
                  {sec.content?.trim() && (
                    <Button
                      size="xs"
                      variant="secondary"
                      leftIcon={<Wand2 className="h-3 w-3" />}
                      onClick={() =>
                        onOpenAI("improve", {
                          targetType: "custom",
                          index: idx,
                          content: sec.content,
                          section: sec.title || "Custom Section",
                        })
                      }
                    >
                      Improve
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ customSections: list.filter((_, i) => i !== idx) })
                    }
                    className="p-1.5 rounded-md text-ink-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    aria-label="Remove custom section"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <Input
                label="Section Heading"
                placeholder="Awards & Honors"
                value={sec.title || ""}
                onChange={(e) => updateItem(idx, { title: e.target.value })}
              />
              <Textarea
                label="Content"
                rows={3}
                placeholder="Add details..."
                value={sec.content || ""}
                onChange={(e) => updateItem(idx, { content: e.target.value })}
              />
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
