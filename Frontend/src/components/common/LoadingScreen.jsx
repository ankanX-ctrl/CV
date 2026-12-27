import Logo from "./Logo";

export default function LoadingScreen({ message = "Loading workspace..." }) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-surface gap-4 px-4">
      <div className="animate-pulse">
        <Logo size="lg" />
      </div>
      <div className="flex items-center gap-2 text-xs text-ink-muted font-medium">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-ping" />
        <span>{message}</span>
      </div>
    </div>
  );
}
