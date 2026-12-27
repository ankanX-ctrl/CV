export function formatDateShort(value) {
  if (!value) return "";
  const str = String(value).trim();
  if (/^\d{4}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return str;
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function formatRelativeTime(value) {
  if (!value) return "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "U";
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function safeUrl(url = "") {
  const trimmed = String(url).trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getApiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  const data = error.response?.data;
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message || e.msg).filter(Boolean).join(", ");
  }
  if (error.message === "Network Error") {
    return "Cannot reach the server. Please verify the backend API is running.";
  }
  return error.message || fallback;
}

export function calculateResumeCompleteness(resume) {
  if (!resume) return 0;
  let score = 0;
  const pi = resume.personalInfo || {};
  if (pi.fullName?.trim()) score += 10;
  if (pi.email?.trim()) score += 5;
  if (pi.phone?.trim() || pi.location?.trim()) score += 5;
  if (resume.summary?.trim()) score += 15;
  if (resume.experience?.length > 0) score += 20;
  if (resume.education?.length > 0) score += 15;
  if (resume.skills?.some((g) => g.items?.length > 0)) score += 15;
  if (resume.projects?.length > 0) score += 10;
  if (resume.certifications?.length > 0 || resume.socialLinks?.length > 0 || resume.languages?.length > 0) {
    score += 5;
  }
  return Math.min(100, score);
}
