export const TEMPLATE_META = {
  modern: {
    slug: "modern",
    name: "Modern",
    description: "A crisp two-column layout with blue accents, clear hierarchy, and generous breathing room.",
    category: "professional",
    accent: "#2563eb",
    accentSoft: "#eff6ff",
    badge: "Popular",
    font: "sans",
    tags: ["Two-Column", "Tech", "Balanced"],
  },
  professional: {
    slug: "professional",
    name: "Professional",
    description: "A structured corporate format with slate typography designed for enterprise and consulting roles.",
    category: "professional",
    accent: "#1e293b",
    accentSoft: "#f1f5f9",
    badge: "Corporate",
    font: "sans",
    tags: ["Single-Column", "Formal", "ATS-Ready"],
  },
  minimal: {
    slug: "minimal",
    name: "Minimal",
    description: "Ultra-clean, distraction-free ATS-friendly layout that lets your experience speak first.",
    category: "minimal",
    accent: "#3f3f46",
    accentSoft: "#f4f4f5",
    badge: "ATS-First",
    font: "sans",
    tags: ["Clean", "ATS-Optimized", "Universal"],
  },
  creative: {
    slug: "creative",
    name: "Creative",
    description: "Expressive violet header band and editorial accents crafted for designers and product builders.",
    category: "creative",
    accent: "#7c3aed",
    accentSoft: "#f5f3ff",
    badge: "Design",
    font: "sans",
    tags: ["Editorial", "Vibrant", "Portfolio"],
  },
  executive: {
    slug: "executive",
    name: "Executive",
    description: "Refined serif typography with deep teal accents tailored for senior and leadership profiles.",
    category: "professional",
    accent: "#0f766e",
    accentSoft: "#f0fdfa",
    badge: "Leadership",
    font: "serif",
    tags: ["Serif", "Senior", "Elegant"],
  },
};

export const TEMPLATE_LIST = Object.values(TEMPLATE_META);

export const ACCENT_PRESETS = [
  { id: "default", label: "Template Default", value: null },
  { id: "indigo", label: "Indigo", value: "#4f46e5" },
  { id: "blue", label: "Royal Blue", value: "#2563eb" },
  { id: "teal", label: "Deep Teal", value: "#0f766e" },
  { id: "slate", label: "Slate", value: "#1e293b" },
  { id: "violet", label: "Violet", value: "#7c3aed" },
  { id: "rose", label: "Crimson", value: "#be123c" },
  { id: "emerald", label: "Emerald", value: "#047857" },
];

export const EMPTY_RESUME = {
  title: "Untitled Resume",
  templateId: "modern",
  status: "draft",
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    profileImage: "",
    website: "",
  },
  summary: "",
  education: [],
  experience: [],
  skills: [],
  projects: [],
  certifications: [],
  socialLinks: [],
  languages: [],
  customSections: [],
};

export const SOCIAL_PLATFORMS = [
  "LinkedIn",
  "GitHub",
  "Portfolio",
  "X / Twitter",
  "Dribbble",
  "Behance",
  "Medium",
  "Stack Overflow",
  "Other",
];

export const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
  "Remote",
];

export const EXPERIENCE_LEVELS = [
  "Fresher / Entry Level",
  "Junior (1-2 years)",
  "Mid-Level (3-5 years)",
  "Senior (5-8 years)",
  "Lead / Staff (8+ years)",
  "Executive / Director",
];

export const EDITOR_SECTIONS = [
  { id: "personal", label: "Personal", shortLabel: "Info" },
  { id: "image", label: "Photo", shortLabel: "Photo" },
  { id: "summary", label: "Summary", shortLabel: "Summary" },
  { id: "experience", label: "Experience", shortLabel: "Work" },
  { id: "education", label: "Education", shortLabel: "Edu" },
  { id: "skills", label: "Skills", shortLabel: "Skills" },
  { id: "projects", label: "Projects", shortLabel: "Projects" },
  { id: "certifications", label: "Certifications", shortLabel: "Certs" },
  { id: "social", label: "Social Links", shortLabel: "Links" },
  { id: "languages", label: "Languages", shortLabel: "Lang" },
  { id: "custom", label: "Custom", shortLabel: "Custom" },
];
