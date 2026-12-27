import { Link } from "react-router-dom";
import Logo from "@/components/common/Logo";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface-elevated/60 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Logo />
            <p className="text-xs text-ink-muted leading-relaxed max-w-xs">
              AI-powered resume creation with clean ATS-friendly templates and instant PDF
              and DOCX exports.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink mb-3">
              Product
            </h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <a href="/#features" className="hover:text-ink transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="/#templates" className="hover:text-ink transition-colors">
                  Templates
                </a>
              </li>
              <li>
                <a href="/#ai-power" className="hover:text-ink transition-colors">
                  AI Assistant
                </a>
              </li>
              <li>
                <a href="/#pricing" className="hover:text-ink transition-colors">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink mb-3">
              Workspace
            </h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link to="/dashboard" className="hover:text-ink transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/templates" className="hover:text-ink transition-colors">
                  Template Gallery
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-ink transition-colors">
                  Profile & Usage
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink mb-3">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link to="/login" className="hover:text-ink transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-ink transition-colors">
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-ink transition-colors">
                  Reset password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
          <p>© {new Date().getFullYear()} ResumeAI. Built with precision.</p>
          <p>Protected with HTTP-only JWT sessions & CSRF double-submit cookies.</p>
        </div>
      </div>
    </footer>
  );
}
