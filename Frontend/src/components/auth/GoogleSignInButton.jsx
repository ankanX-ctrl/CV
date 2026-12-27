import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/format";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function GoogleSignInButton({ onSuccess, text = "continue_with" }) {
  const { googleLogin } = useAuth();
  const btnContainerRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const existing = document.getElementById("google-identity-script");
    if (existing) {
      if (window.google?.accounts?.id) {
        setScriptReady(true);
      } else {
        existing.addEventListener("load", () => setScriptReady(true));
      }
      return;
    }

    const script = document.createElement("script");
    script.id = "google-identity-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptReady(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!scriptReady || !GOOGLE_CLIENT_ID || !btnContainerRef.current) return;
    if (!window.google?.accounts?.id) return;

    try {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response?.credential) return;
          setLoading(true);
          try {
            await googleLogin(response.credential);
            toast.success("Signed in with Google");
            onSuccess?.();
          } catch (err) {
            toast.error(
              getApiErrorMessage(err, "Google authentication failed. Please try email login.")
            );
          } finally {
            setLoading(false);
          }
        },
      });

      btnContainerRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(btnContainerRef.current, {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        width: btnContainerRef.current.offsetWidth || 360,
        text,
      });
    } catch {
      // Ignore GIS init errors if blocked by browser extensions
    }
  }, [scriptReady, googleLogin, onSuccess, text]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        onClick={() =>
          toast.info(
            "Add VITE_GOOGLE_CLIENT_ID in Frontend/.env to enable Google Sign-In."
          )
        }
        className="w-full h-10 rounded-lg border border-line bg-surface-elevated hover:bg-surface-muted transition-colors flex items-center justify-center gap-2.5 text-sm font-medium text-ink-secondary btn-focus"
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>
    );
  }

  return (
    <div className="w-full relative">
      <div ref={btnContainerRef} className="w-full flex justify-center min-h-[40px]" />
      {loading && (
        <div className="absolute inset-0 bg-surface-elevated/80 rounded-lg flex items-center justify-center text-xs font-medium text-ink-muted">
          Signing in...
        </div>
      )}
    </div>
  );
}
