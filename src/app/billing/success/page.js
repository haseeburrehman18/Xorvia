"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import { PENDING_PLAN_KEY } from "../../../lib/billing";

export default function BillingSuccessPage() {
  const router = useRouter();
  const [state, setState] = useState("checking");

  useEffect(() => {
    let alive = true;
    let timer;
    let lastSessionCheck = 0;
    const sessionId = new URLSearchParams(window.location.search).get("session_id");
    const startedAt = Date.now();
    async function check() {
      try {
        if (sessionId && Date.now() - lastSessionCheck >= 10000) {
          lastSessionCheck = Date.now();
          const confirmation = await api.post("/billing/confirm-checkout", { sessionId });
          const confirmedPlan = confirmation.data?.plan;
          if (
            confirmation.data?.confirmed === true &&
            ["PLUS", "STARTER", "PRO"].includes(confirmedPlan) &&
            ["active", "trialing"].includes(confirmation.data?.subscriptionStatus)
          ) {
            sessionStorage.removeItem(PENDING_PLAN_KEY);
            if (alive) setState("success");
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
          sessionStorage.removeItem(PENDING_PLAN_KEY);
          if (alive) setState("success");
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
    return () => { alive = false; window.clearTimeout(timer); };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
        {state === "checking" && <><h1 className="text-2xl font-bold">Confirming your payment</h1><p className="mt-3 text-slate-600">Stripe is confirming your subscription. This can take a few seconds.</p></>}
        {state === "success" && <><div className="text-4xl text-emerald-600">✓</div><h1 className="mt-3 text-2xl font-bold">Payment successful</h1><p className="mt-3 text-slate-600">Your plan is active. You can continue to your workspace.</p><button onClick={() => router.push("/main")} className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Continue</button></>}
        {state === "pending" && <><h1 className="text-2xl font-bold">We couldn’t verify your subscription</h1><p className="mt-3 text-slate-600">If Stripe shows that you were charged, don’t pay again. Refresh this page or contact support with your receipt. You can also check your plan in Billing settings.</p><button onClick={() => window.location.reload()} className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Check payment again</button><Link href="/app/setting?tab=billing" className="ml-3 inline-block text-indigo-700 underline">Billing settings</Link></>}
      </section>
    </main>
  );
}
