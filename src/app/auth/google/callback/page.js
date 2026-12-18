"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "../../../../lib/api";
import { ACTIVE_STARTUP_KEY } from "../../../../lib/format";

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
    const isNewUser = params.get("isNewUser") === "true";
    window.history.replaceState(null, "", window.location.pathname);

    if (!accessToken || !refreshToken) {
      queueMicrotask(() =>
        setError("Google sign-in did not return a valid session. Please try again."),
      );
      return;
    }

    fetch("/api/auth/google/callback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken, refreshToken }),
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("We couldn't complete Google sign-in. Please try again.");
        }

        if (isNewUser) {
          router.replace("/auth/Signup?googlePlan=1");
          return;
        }

        let destination = "/main";
        try {
          const startupsResponse = await api.get("/startup");
          const startups = Array.isArray(startupsResponse.data)
            ? startupsResponse.data
            : [];
          if (startups.length > 0) {
            const latestStartup = [...startups].sort(
              (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
            )[0];
            localStorage.setItem(ACTIVE_STARTUP_KEY, latestStartup.id);
            destination = "/app/Overview";
          }
        } catch {
          toast.error("Signed in, but your workspace could not be loaded yet.");
        }

        router.replace(destination);
      })
      .catch((callbackError) => {
        setError(callbackError.message);
      });
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {error ? (
          <>
            <h1 className="text-xl font-semibold">Sign-in didn&apos;t finish</h1>
            <p className="mt-3 text-sm text-slate-600">{error}</p>
            <a
              href="/auth/Login"
              className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Return to login
            </a>
          </>
        ) : (
          <>
            <div className="mx-auto size-8 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
            <h1 className="mt-5 text-xl font-semibold">Signing you in…</h1>
            <p className="mt-2 text-sm text-slate-600">
              Just a moment while we open your workspace.
            </p>
          </>
        )}
      </section>
    </main>
  );
}
