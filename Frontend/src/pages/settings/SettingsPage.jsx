import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  Check,
  Info,
  LogOut,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { uploadService } from "@/services/upload.service";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { getApiErrorMessage, getInitials } from "@/utils/format";
import { cn } from "@/utils/cn";

export default function SettingsPage() {
  const { user, aiUsage, refreshAIUsage, updateUserAvatar, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    refreshAIUsage();
  }, [refreshAIUsage]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }
    setUploading(true);
    try {
      const data = await uploadService.uploadProfileImage(file);
      if (data?.file?.url) {
        updateUserAvatar(data.file.url);
      }
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to upload profile image"));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Signed out successfully");
      navigate("/");
    } catch {
      toast.error("Sign out failed");
    }
  };

  const totalAI = aiUsage?.totalRequests || 0;
  const usageRows = [
    { label: "Professional Summary", count: aiUsage?.summaryRequests || 0, color: "bg-brand-500" },
    { label: "Work Experience", count: aiUsage?.experienceRequests || 0, color: "bg-violet-500" },
    { label: "Skills Suggestions", count: aiUsage?.skillsRequests || 0, color: "bg-emerald-500" },
    { label: "Project Descriptions", count: aiUsage?.projectRequests || 0, color: "bg-amber-500" },
    { label: "Improve Content", count: aiUsage?.improveContentRequests || 0, color: "bg-sky-500" },
  ];

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage your profile photo, appearance preferences, and AI generation usage.
        </p>
      </div>

      {/* Profile Card */}
      <section className="rounded-2xl border border-line bg-surface-elevated p-6 space-y-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <UserIcon className="h-4 w-4 text-brand-500" />
          <h2>Account Profile</h2>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative group shrink-0">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-20 w-20 rounded-2xl object-cover border border-line"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-brand-600 text-white flex items-center justify-center text-2xl font-bold">
                {getInitials(user?.name)}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1.5 -right-1.5 h-8 w-8 rounded-full bg-surface-elevated border border-line shadow-sm flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors"
              aria-label="Upload profile photo"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-ink">{user?.name}</h3>
              <Badge variant="brand" className="capitalize">
                {user?.authProvider === "google" ? "Google Account" : "Email Account"}
              </Badge>
            </div>
            <p className="text-sm text-ink-muted truncate">{user?.email}</p>
            <div className="pt-1.5">
              <Button
                variant="secondary"
                size="xs"
                loading={uploading}
                onClick={() => fileInputRef.current?.click()}
                leftIcon={<Camera className="h-3.5 w-3.5" />}
              >
                Upload new photo
              </Button>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-subtle/70 p-3.5 flex items-start gap-2.5 text-xs text-ink-muted">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-ink-muted" />
          <p>
            Updating your display name, email, or password directly from settings is not
            currently exposed by the backend API. To reset your password, use the{" "}
            <span className="font-medium text-ink-secondary">Forgot password</span> flow.
          </p>
        </div>
      </section>

      {/* Appearance / Theme */}
      <section className="rounded-2xl border border-line bg-surface-elevated p-6 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Appearance</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Choose your preferred workspace theme. Saved automatically in your browser.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          {[
            {
              id: "light",
              title: "Light Mode",
              desc: "Crisp neutral canvas with high contrast",
              icon: Sun,
            },
            {
              id: "dark",
              title: "Dark Mode",
              desc: "Deep slate surfaces designed for focus",
              icon: Moon,
            },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all btn-focus",
                  active
                    ? "border-brand-500 bg-brand-50/60 dark:bg-brand-500/10 ring-1 ring-brand-500/30"
                    : "border-line bg-surface-subtle/40 hover:border-line-strong"
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center border",
                      opt.id === "light"
                        ? "bg-white text-amber-500 border-slate-200"
                        : "bg-slate-900 text-indigo-300 border-slate-700"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{opt.title}</p>
                    <p className="text-xs text-ink-muted">{opt.desc}</p>
                  </div>
                </div>
                {active && (
                  <span className="h-6 w-6 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* AI Usage Breakdown */}
      <section className="rounded-2xl border border-line bg-surface-elevated p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
              <Sparkles className="h-4 w-4 text-brand-500" />
              AI Usage Overview
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Live generation counts fetched directly from your account. Rate limit: 35 requests / hour.
            </p>
          </div>
          <Badge variant="brand" className="text-xs px-3 py-1">
            {totalAI} Total Requests
          </Badge>
        </div>

        <div className="space-y-3.5">
          {usageRows.map((row) => {
            const pct = totalAI > 0 ? Math.round((row.count / totalAI) * 100) : 0;
            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-secondary">{row.label}</span>
                  <span className="font-mono text-ink-muted">
                    {row.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all duration-500", row.color)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {aiUsage?.lastUsedAt && (
          <p className="text-[11px] text-ink-muted pt-2 border-t border-line">
            Last AI request:{" "}
            {new Date(aiUsage.lastUsedAt).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        )}
      </section>

      {/* Session & Sign Out */}
      <section className="rounded-2xl border border-line bg-surface-elevated p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">Active Session</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Signed in securely using an HTTP-only session cookie with CSRF protection.
            </p>
          </div>
        </div>
        <Button
          variant="danger"
          size="sm"
          leftIcon={<LogOut className="h-4 w-4" />}
          onClick={handleLogout}
        >
          Sign out
        </Button>
      </section>
    </div>
  );
}
