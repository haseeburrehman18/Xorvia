"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PENDING_PLAN_KEY } from "../../../lib/billing";

export default function BillingCancelPage() {
  useEffect(() => sessionStorage.removeItem(PENDING_PLAN_KEY), []);
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold">Payment was not completed</h1>
        <p className="mt-3 text-slate-600">Your account stays on its current plan. You can return to plans and try again whenever you’re ready.</p>
        <Link href="/app/Subscription" className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Return to plans</Link>
      </section>
    </main>
  );
}
