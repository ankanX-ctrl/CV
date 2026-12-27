import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  FileText,
  Layers,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Wand2,
  Zap,
} from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ResumeThumbnail from "@/components/templates/ResumeThumbnail";
import { TEMPLATE_LIST } from "@/constants/templates";
import { SHOWCASE_RESUME } from "@/utils/samplePreviewResume";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/utils/cn";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Context-Aware AI Writer",
    description:
      "Draft tailored summaries, impact-driven experience bullets, curated skills, and polished project descriptions in seconds.",
  },
  {
    icon: Layers,
    title: "Five Precision A4 Templates",
    description:
      "Switch effortlessly between Modern, Professional, Minimal, Creative, and Executive layouts without losing a word.",
  },
  {
    icon: Download,
    title: "PDF & DOCX Exports",
    description:
      "Export crisp, ATS-readable PDFs and editable Microsoft Word documents straight from our backend rendering pipeline.",
  },
  {
    icon: Wand2,
    title: "One-Click Content Improvement",
    description:
      "Rewrite rough notes into sharp, action-verb-led phrasing while keeping full editing control before applying.",
  },
  {
    icon: ShieldCheck,
    title: "Security-First Architecture",
    description:
      "HTTP-only JWT sessions, strict CSRF double-submit cookies, and validated file uploads protect every career document.",
  },
  {
    icon: Palette,
    title: "Adaptive Dark & Light Mode",
    description:
      "Work comfortably at any hour in a refined workspace inspired by modern developer and productivity tools.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Create or start from sample",
    description:
      "Spin up a blank resume or start with a structured sample pre-populated with best-practice sections.",
  },
  {
    number: "02",
    title: "Draft & enhance with AI",
    description:
      "Fill in your role, skills, and raw bullet notes. Let the AI assistant craft polished prose you can edit before applying.",
  },
  {
    number: "03",
    title: "Pick a template & export",
    description:
      "Preview your resume at exact A4 scale across five designs, then download a print-ready PDF or DOCX file.",
  },
];

const AI_CAPABILITIES = [
  {
    label: "Professional Summary",
    desc: "50–80 word ATS-ready pitch tailored to your target role and skill stack.",
  },
  {
    label: "Work Experience Bullets",
    desc: "Transforms everyday responsibilities into concise, action-verb statements.",
  },
  {
    label: "Skill Categorization",
    desc: "Suggests structured technical and soft skills grouped logically by domain.",
  },
  {
    label: "Project Descriptions",
    desc: "Highlights project purpose, key features, and technologies cleanly.",
  },
  {
    label: "Improve Existing Text",
    desc: "Elevates grammar, clarity, and structure without fabricating achievements.",
  },
];

const TESTIMONIALS = [
  {
    name: "Priya Nair",
    role: "Senior Frontend Engineer",
    quote:
      "I went from an outdated two-page Word doc to a razor-sharp Modern resume in 15 minutes. The AI bullet rewriter actually respects my original facts instead of inventing numbers.",
  },
  {
    name: "Daniel Okafor",
    role: "Product Manager",
    quote:
      "Switching templates while keeping the exact same content saved me hours. Exporting both PDF and DOCX meant I was ready for every recruiter portal.",
  },
  {
    name: "Maya Lin",
    role: "UX Designer",
    quote:
      "The editor feels like Linear meets Notion — calm, fast, zero clutter. Dark mode at 11 PM while polishing my portfolio resume is genuinely a joy.",
  },
];

const PRICING = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    description: "Everything you need to build and export polished resumes.",
    features: [
      "Multiple resumes & drafts",
      "All 5 predefined A4 templates",
      "AI writing assistant (35 req/hr)",
      "PDF & DOCX exports",
      "Profile photo & file uploads",
    ],
    cta: "Start building free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    description: "Preview tier for teams & power users (billing not yet connected).",
    features: [
      "Unlimited AI generations",
      "Priority export queue",
      "Custom accent color presets",
      "Version history (roadmap)",
      "Tailored job-match scoring (roadmap)",
    ],
    cta: "Coming soon",
    highlighted: true,
    uiOnly: true,
  },
  {
    name: "Team",
    price: "$39",
    period: "/month",
    description: "Preview tier for career coaches & bootcamps (billing not yet connected).",
    features: [
      "Shared template library",
      "Reviewer commenting (roadmap)",
      "Cohort analytics dashboard",
      "Dedicated support",
    ],
    cta: "Coming soon",
    highlighted: false,
    uiOnly: true,
  },
];

const FAQS = [
  {
    q: "Are the exported resumes ATS-friendly?",
    a: "Yes. Every template uses clean semantic hierarchy, standard headings, and readable typography. The Minimal and Professional templates are specifically tuned for strict applicant tracking systems.",
  },
  {
    q: "Does the AI fabricate experience or metrics?",
    a: "No. Our backend AI prompts strictly forbid inventing numbers, achievements, or qualifications, and you can always inspect and edit every suggestion before applying it to your resume.",
  },
  {
    q: "Which export formats are supported?",
    a: "You can download both PDF (rendered via Puppeteer on the backend) and editable DOCX (Microsoft Word) files, plus use built-in browser print preview.",
  },
  {
    q: "How is my account and resume data protected?",
    a: "Authentication uses HTTP-only JWT cookies rather than localStorage, paired with CSRF double-submit cookie protection, rate limiting, and server-side file signature validation.",
  },
  {
    q: "Can I use my existing resume file?",
    a: "Yes. Inside the resume editor, you can attach an existing PDF or DOCX reference file securely to any resume using our Cloudinary-backed upload pipeline.",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [heroTemplate, setHeroTemplate] = useState("modern");
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-surface text-ink flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-line/60">
          <div className="absolute inset-0 dot-grid opacity-50 pointer-events-none" />
          <div
            className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl opacity-25 dark:opacity-20 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, #6366f1 0%, #8b5cf6 45%, transparent 75%)",
            }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-center max-w-3xl mx-auto"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-brand-50/80 dark:border-brand-500/25 dark:bg-brand-500/10 px-3.5 py-1 text-xs font-medium text-brand-700 dark:text-brand-300 mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Resume Builder · Built for clarity & speed
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-ink leading-[1.08]">
                Build an exceptional resume in{" "}
                <span className="bg-gradient-to-r from-brand-600 via-violet-600 to-brand-500 dark:from-brand-400 dark:via-violet-400 dark:to-indigo-300 bg-clip-text text-transparent">
                  minutes, not days
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-ink-muted max-w-2xl mx-auto leading-relaxed">
                Craft crisp, ATS-ready resumes with AI writing assistance, five
                designer A4 templates, live preview, and instant PDF & DOCX exports.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                  <Button size="xl" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    {isAuthenticated ? "Open my workspace" : "Create your resume free"}
                  </Button>
                </Link>
                <a href="#templates">
                  <Button size="xl" variant="secondary">
                    Explore templates
                  </Button>
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  5 ATS-ready templates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Real PDF & DOCX export
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-emerald-500" />
                  Secure HTTP-only sessions
                </span>
              </div>
            </motion.div>

            {/* Interactive Product Preview */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-14 max-w-5xl mx-auto"
            >
              <div className="rounded-2xl border border-line bg-surface-elevated shadow-elevated overflow-hidden">
                {/* Mock App Window Chrome */}
                <div className="h-12 border-b border-line bg-surface-subtle/90 px-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    <span className="ml-3 hidden sm:inline text-xs font-medium text-ink-muted">
                      Senior Product Engineer.resume
                    </span>
                  </div>
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {TEMPLATE_LIST.map((tpl) => (
                      <button
                        key={tpl.slug}
                        type="button"
                        onClick={() => setHeroTemplate(tpl.slug)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap",
                          heroTemplate === tpl.slug
                            ? "bg-brand-600 text-white shadow-sm"
                            : "text-ink-muted hover:text-ink hover:bg-surface-muted"
                        )}
                      >
                        {tpl.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Split Editor Preview */}
                <div className="grid md:grid-cols-12 bg-surface-muted/40">
                  <div className="hidden md:flex md:col-span-5 flex-col gap-3 p-5 border-r border-line bg-surface-elevated">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink">Editor</span>
                      <Badge variant="brand">
                        <Sparkles className="h-3 w-3" />
                        AI Ready
                      </Badge>
                    </div>
                    <div className="rounded-lg border border-line bg-surface-subtle p-3 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                        Personal Info
                      </p>
                      <div className="h-7 rounded-md bg-surface-elevated border border-line px-2.5 flex items-center text-xs text-ink font-medium">
                        {SHOWCASE_RESUME.personalInfo.fullName}
                      </div>
                      <div className="h-7 rounded-md bg-surface-elevated border border-line px-2.5 flex items-center text-[11px] text-ink-muted">
                        {SHOWCASE_RESUME.personalInfo.email}
                      </div>
                    </div>
                    <div className="rounded-lg border border-brand-200 dark:border-brand-500/30 bg-brand-50/50 dark:bg-brand-500/10 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                          AI Summary Draft
                        </p>
                        <Zap className="h-3 w-3 text-brand-500" />
                      </div>
                      <p className="text-[11px] leading-relaxed text-ink-secondary line-clamp-4">
                        {SHOWCASE_RESUME.summary}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-600 dark:text-brand-400">
                        <Check className="h-3 w-3" /> Applied to resume
                      </span>
                    </div>
                    <div className="rounded-lg border border-line bg-surface-subtle p-3 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                        Skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {["React", "Node.js", "MongoDB", "Tailwind CSS", "AWS", "Python"].map(
                          (skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded-md bg-surface-elevated border border-line text-[10px] font-medium text-ink-secondary"
                            >
                              {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-7 p-4 sm:p-6 flex items-center justify-center">
                    <div className="w-full max-w-[440px] rounded-lg overflow-hidden shadow-paper ring-1 ring-slate-900/10">
                      <ResumeThumbnail
                        resume={SHOWCASE_RESUME}
                        templateId={heroTemplate}
                        aspectClass="aspect-[210/270]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge variant="brand" className="mb-3">Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Everything you need to ship a standout resume
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              A focused writing environment paired with practical AI and clean document engineering.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="rounded-2xl border border-line bg-surface-elevated p-6 hover:border-line-strong hover:shadow-soft transition-all"
                >
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 flex items-center justify-center mb-4 border border-brand-100 dark:border-brand-500/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-ink">{feature.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 border-y border-line/70 bg-surface-muted/35">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <Badge variant="neutral" className="mb-3">Workflow</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                From blank page to hired in three steps
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {STEPS.map((step, idx) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="relative rounded-2xl border border-line bg-surface-elevated p-7"
                >
                  <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/15 px-2.5 py-1 rounded-md">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Template Showcase */}
        <section id="templates" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <Badge variant="brand" className="mb-3">Templates</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                Five timeless, ATS-tested templates
              </h2>
              <p className="mt-2 text-base text-ink-muted max-w-xl">
                Every design renders accurately in A4 preview and exports cleanly to PDF and DOCX.
              </p>
            </div>
            <Link to={isAuthenticated ? "/templates" : "/register"}>
              <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Browse all templates
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {TEMPLATE_LIST.map((tpl) => (
              <div
                key={tpl.slug}
                className="group rounded-2xl border border-line bg-surface-elevated overflow-hidden hover:border-brand-500/50 hover:shadow-soft transition-all"
              >
                <div className="p-3 bg-surface-muted/60 border-b border-line">
                  <div className="rounded-md overflow-hidden shadow-sm ring-1 ring-slate-900/10 transition-transform duration-300 group-hover:scale-[1.02]">
                    <ResumeThumbnail resume={SHOWCASE_RESUME} templateId={tpl.slug} />
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">{tpl.name}</h3>
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: tpl.accent }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-ink-muted line-clamp-2">{tpl.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AI Section */}
        <section id="ai-power" className="py-20 border-y border-line/70 bg-surface-muted/35">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <Badge variant="violet">
                <Sparkles className="h-3 w-3" />
                Powered by Gemini AI
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-tight">
                Write sharper career copy without sounding robotic
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Our AI assistant integrates directly into every section of the editor.
                Review, edit, and approve generated text before it ever touches your resume.
              </p>
              <div className="pt-2">
                <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                  <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Try the AI editor
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3.5">
              {AI_CAPABILITIES.map((cap, idx) => (
                <div
                  key={cap.label}
                  className={cn(
                    "rounded-xl border border-line bg-surface-elevated p-4 hover:border-brand-500/40 transition-colors",
                    idx === AI_CAPABILITIES.length - 1 && "sm:col-span-2"
                  )}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="h-6 w-6 rounded-md bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                      <Wand2 className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-sm font-semibold text-ink">{cap.label}</h3>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">{cap.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="neutral" className="mb-3">Testimonials</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-ink">
              Trusted by ambitious builders
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-line bg-surface-elevated p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    “{item.quote}”
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-line">
                  <p className="text-sm font-semibold text-ink">{item.name}</p>
                  <p className="text-xs text-ink-muted">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing (UI Preview) */}
        <section id="pricing" className="py-20 border-t border-line/70 bg-surface-muted/35">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <Badge variant="neutral" className="mb-3">Pricing</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                Simple, transparent plans
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                All core features are free today. Pro and Team cards are UI previews only.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {PRICING.map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "rounded-2xl border p-7 flex flex-col justify-between bg-surface-elevated",
                    plan.highlighted
                      ? "border-brand-500 ring-1 ring-brand-500/30 shadow-soft"
                      : "border-line"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-ink">{plan.name}</h3>
                      {plan.uiOnly && <Badge variant="warning">Preview</Badge>}
                    </div>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold tracking-tight text-ink">
                        {plan.price}
                      </span>
                      <span className="text-xs text-ink-muted">{plan.period}</span>
                    </div>
                    <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                      {plan.description}
                    </p>
                    <ul className="mt-6 space-y-2.5">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-ink-secondary">
                          <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7">
                    {plan.uiOnly ? (
                      <Button variant="secondary" className="w-full" disabled>
                        {plan.cta}
                      </Button>
                    ) : (
                      <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                        <Button variant="primary" className="w-full">
                          {plan.cta}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="neutral" className="mb-3">FAQ</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-ink">
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-line bg-surface-elevated overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink hover:bg-surface-muted/50 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-ink-muted transition-transform shrink-0",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-sm text-ink-muted leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto rounded-3xl bg-slate-950 text-white p-10 sm:p-14 text-center relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-45 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 30% 20%, rgba(99,102,241,0.6) 0%, transparent 55%), radial-gradient(circle at 80% 80%, rgba(124,58,237,0.5) 0%, transparent 55%)",
              }}
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-brand-300 mx-auto">
                <FileText className="h-6 w-6" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Ready to land your next role?
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Create your account in seconds and start crafting an AI-enhanced resume
                that stands out to recruiters and hiring managers.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                  <Button
                    size="xl"
                    className="bg-white text-slate-900 hover:bg-slate-100 border-white"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {isAuthenticated ? "Go to Dashboard" : "Get started for free"}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
