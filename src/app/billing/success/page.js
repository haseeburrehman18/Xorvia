"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { api } from "../../../lib/api";
import { PENDING_PLAN_KEY } from "../../../lib/billing";
import { setPlanPending } from "../../../lib/actions/auth";

function Card({ icon, title, children, actions }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-100 via-white to-purple-100 p-6">
      <section className="w-full max-w-lg rounded-3xl border border-white/60 bg-white p-9 text-center shadow-xl shadow-indigo-500/10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl">{icon}</div>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
        <div className="mt-3 text-sm leading-6 text-slate-600">{children}</div>
        {actions && <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
      </section>
    </main>
  );
}

export default function BillingSuccessPage() {
  const router = useRouter();
  const [state, setState] = useState("checking");

  useEffect(() => {
    let alive = true;
    let timer;
    let lastSessionCheck = 0;
    const sessionId = new URLSearchParams(window.location.search).get("session_id");
    const startedAt = Date.now();

    async function succeed() {
      sessionStorage.removeItem(PENDING_PLAN_KEY);
      // The plan is confirmed now, so stop routing this user to plan selection.
      await setPlanPending(false);
      if (alive) setState("success");
    }

    async function check() {
      try {
        if (sessionId && Date.now() - lastSessionCheck >= 10000) {
          lastSessionCheck = Date.now();
          const confirmation = await api.post("/billing/confirm-checkout", { sessionId });
          if (
            confirmation.data?.confirmed === true &&
            ["PLUS", "STARTER", "PRO"].includes(confirmation.data?.plan) &&
            ["active", "trialing"].includes(confirmation.data?.subscriptionStatus)
          ) {
            await succeed();
            return;
          }
        }
        const response = await api.get("/user");
        const plan = response.data?.plan;
        const status = response.data?.stripeSubscriptionStatus;
        if (
          ["PLUS", "STARTER", "PRO"].includes(plan) &&
          (!status || ["active", "trialing"].includes(status))
        ) {
          await succeed();
          return;
        }
      } catch {}
      if (!alive) return;
      if (Date.now() - startedAt >= 60000) {
        setState("pending");
        return;
      }
      timer = window.setTimeout(check, 2000);
    }
    check();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  if (state === "success") {
    return (
      <Card
        icon={<span className="flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={34} /></span>}
        title="Payment successful"
        actions={
          <button type="button" onClick={() => router.push("/main")} className="xb xb--primary">
            Continue to your workspace
          </button>
        }
      >
        Your plan is active. You can start building right away.
      </Card>
    );
  }

  if (state === "pending") {
    return (
      <Card
        icon={<span className="flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><TriangleAlert size={32} /></span>}
        title="We couldn’t verify your subscription yet"
        actions={
          <>
            <button type="button" onClick={() => window.location.reload()} className="xb xb--primary">
              Check payment again
            </button>
            <Link href="/app/setting?tab=billing" className="xb xb--outline">
              Billing settings
            </Link>
          </>
        }
      >
        If Stripe shows that you were charged, don’t pay again. Refresh this page or contact support with your receipt.
      </Card>
    );
  }

  return (
    <Card
      icon={<span className="flex size-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><Loader2 size={32} className="animate-spin" /></span>}
      title="Confirming your payment"
    >
      Stripe is confirming your subscription. This can take a few seconds.
    </Card>
  );
}
