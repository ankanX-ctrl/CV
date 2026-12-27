import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import Button from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 border border-brand-100 dark:border-brand-500/20">
          <Compass className="h-7 w-7" />
        </div>
        <div>
          <p className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400 mb-1">
            ERROR 404
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Page not found</h1>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link to="/">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Home
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="primary">Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
