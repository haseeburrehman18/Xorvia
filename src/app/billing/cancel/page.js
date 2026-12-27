"use client";
import { useEffect } from "react";
import Link from "next/link";
import { CircleOff } from "lucide-react";
import { PENDING_PLAN_KEY } from "../../../lib/billing";

export default function BillingCancelPage() {
  useEffect(() => sessionStorage.removeItem(PENDING_PLAN_KEY), []);
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-100 via-white to-purple-100 p-6">
      <section className="w-full max-w-lg rounded-3xl border border-white/60 bg-white p-9 text-center shadow-xl shadow-indigo-500/10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <CircleOff size={32} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">Payment was not completed</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Nothing was charged and your account stays on its current plan. You can return to plans and try again whenever you’re ready.
        </p>
        {/* Middleware sends users who still need to pick a plan to plan selection. */}
        <Link href="/app/Subscription" className="xb xb--primary mt-7">
          Return to plans
        </Link>
      </section>
    </main>
  );
}
