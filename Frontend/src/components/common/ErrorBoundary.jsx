import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import Button from "@/components/ui/Button";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("UI ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-line bg-surface-elevated p-8 text-center shadow-soft">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-bold text-ink">Something went wrong</h1>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              An unexpected interface error occurred. Reloading the page usually fixes it.
            </p>
            <div className="mt-6 flex items-center justify-center gap-2.5">
              <Button
                variant="primary"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => window.location.reload()}
              >
                Reload page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
