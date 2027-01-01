"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "../../../../components/auth/AuthShell";
import { AlertIcon } from "../../../../components/auth/icons";
import { resolveDestination } from "../../../../lib/postLogin";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const handled = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const params = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = params.get("accessToken");
    const refreshToken = params.get("refreshToken");
    const planChosen = params.get("planChosen") !== "false";
    // Tokens travel in the URL fragment; remove them from history right away.
    window.history.replaceState(null, "", window.location.pathname);

    if (!accessToken || !refreshToken) {
      queueMicrotask(() =>
        setError("Google sign-in did not return a valid session. Please try again."),
      );
      return;
    }

    (async () => {
      const response = await fetch("/api/auth/google/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, refreshToken, planChosen }),
      });
      if (!response.ok) {
        throw new Error("We couldn't complete Google sign-in. Please try again.");
      }
      // New Google accounts (and any account that never picked a plan) are
      // sent to plan selection; resolveDestination asks the backend, which is
      // authoritative, instead of trusting the fragment.
      let destination = "/main";
      try {
        destination = await resolveDestination();
      } catch {
        destination = planChosen ? "/main" : "/auth/ChoosePlan";
      }
      router.replace(destination);
    })().catch((callbackError) => setError(callbackError.message));
  }, [router]);

  return (
    <AuthShell ariaLabel="Google sign-in">
      {error ? (
        <div className="xv-step">
          <div className="xv-alert xv-alert--error" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </div>
          <h1 className="xv-title">Sign-in didn&apos;t finish</h1>
          <p className="xv-subtitle">You can try again or use your email and password instead.</p>
          <Link href="/auth/Login" className="xv-submit" style={{ textDecoration: "none" }}>
            Return to login
          </Link>
        </div>
      ) : (
        <div className="xv-success" role="status" aria-live="polite">
          <span className="xv-spinner" aria-hidden style={{ width: 38, height: 38, borderColor: "var(--border-strong)", borderTopColor: "var(--border-focus)", borderWidth: 4 }} />
          <h1 className="xv-title">Signing you in…</h1>
          <p className="xv-subtitle">Just a moment while we open your workspace.</p>
        </div>
      )}
    </AuthShell>
  );
}
