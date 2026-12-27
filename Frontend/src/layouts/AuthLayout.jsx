import { Link } from "react-router-dom";
import { CheckCircle2, Sparkles } from "lucide-react";
import Logo from "@/components/common/Logo";
import ThemeToggle from "@/components/common/ThemeToggle";

const HIGHLIGHTS = [
  "AI-generated summaries, bullets, skills, and project descriptions",
  "Five precision A4 templates with live preview",
  "One-click PDF and DOCX exports powered by our backend",
  "Session-secured with HTTP-only cookies & CSRF protection",
];

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-surface grid lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-10 bg-slate-950 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(99,102,241,0.55) 0%, transparent 55%), radial-gradient(circle at 80% 85%, rgba(124,58,237,0.45) 0%, transparent 50%)",
          }}
        />
        <div className="absolute inset-0 opacity-[0.06] dot-grid" />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center">
            <span className="inline-flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-brand-600/30">
                <Sparkles className="h-[18px] w-[18px]" />
              </span>
              <span className="font-display font-bold text-lg tracking-tight text-white">
                Resume<span className="text-brand-400">AI</span>
              </span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-200">
            <Sparkles className="h-3.5 w-3.5 text-brand-400" />
            Crafted for modern job seekers
          </div>
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Turn your career story into an interview-winning resume.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Write with AI precision, switch seamlessly between five designer templates, and
            export crisp PDF or Word documents ready for every application.
          </p>
          <ul className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-brand-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} ResumeAI. All rights reserved.
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex flex-col min-h-screen">
        <div className="h-16 px-5 sm:px-8 flex items-center justify-between">
          <Link to="/" className="lg:hidden">
            <Logo size="sm" />
          </Link>
          <Link
            to="/"
            className="hidden lg:inline-flex text-xs font-medium text-ink-muted hover:text-ink transition-colors"
          >
            ← Back to home
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex-1 flex items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-[420px]">
            {(title || subtitle) && (
              <div className="mb-7">
                {title && (
                  <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-ink">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
            )}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
