"use client";
import React, { useState } from "react";
import { ChevronDown, ShieldCheck, Zap } from "lucide-react";
import PlanCards, { PLAN_RANK } from "../../../components/plans/PlanCards";
import { useStartup } from "../../../components/StartupProvider";
import { api } from "../../../lib/api";
import { apiMessage } from "../../../lib/format";
import { toast } from "sonner";
import { beginCheckout, normalizePlan } from "../../../lib/billing";

const FAQS = [
  {
    q: "Can I switch plans anytime?",
    a: "You can upgrade from this page whenever you like. Manage billing details or cancel in the Stripe billing portal.",
  },
  {
    q: "Is there a free trial?",
    a: "The Free plan has no time limit and needs no payment. Paid plans start after checkout is completed.",
  },
  {
    q: "What payment methods do you accept?",
    a: "Available methods are shown in Stripe Checkout and depend on your location.",
  },
  {
    q: "Can I get a refund?",
    a: "Contact support if you need help with a billing issue and we will look into it.",
  },
  {
    q: "Do you offer annual discounts?",
    a: "Paid subscriptions are billed monthly for now.",
  },
];

function SubscriptionPage() {
  const { user, reload } = useStartup();
  const [saving, setSaving] = useState("");
  const current = normalizePlan(user?.plan || "FREE");

  async function choose(plan) {
    const target = normalizePlan(plan);
    if (saving || target === current) return;
    if ((PLAN_RANK[target] ?? 0) < (PLAN_RANK[current] ?? 0)) {
      toast.error("You can only move to the same or a higher plan.");
      return;
    }
    setSaving(plan);
    try {
      if (target === "FREE") {
        const response = await api.post("/billing/portal", {
          returnUrl: `${window.location.origin}/app/setting?tab=billing`,
        });
        if (response.data?.url) window.location.assign(response.data.url);
        else throw new Error("Stripe did not return a billing link");
      } else {
        const result = await beginCheckout(target);
        if (result?.updated) {
          await reload();
          if (!result.confirmed) throw new Error("Stripe has not confirmed the upgrade.");
          toast.success("Upgrade paid and confirmed by Stripe");
        }
      }
    } catch (error) {
      if (error.response?.status === 402) {
        toast.error("Stripe could not complete the upgrade payment. Check your payment method in Billing settings and try again.");
      } else if (!error.response) {
        toast.error(`${error.message || "Could not reach the billing API"}. Verify NEXT_PUBLIC_BACKEND_URL in Vercel and confirm the backend is online with HTTPS/CORS enabled.`);
      } else {
        toast.error(apiMessage(error, "Could not update your plan"));
      }
    } finally {
      setSaving("");
    }
  }

  return (
    <div>
      <div className="px-5 py-10 sm:px-7 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
            <Zap size={13} aria-hidden /> Pricing
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h1>
          <p className="mt-3 text-base text-gray-500">
            Choose the plan that fits your startup journey. No hidden fees, cancel anytime.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-6xl">
          <PlanCards current={current} savingPlan={saving} onSelect={choose} />
          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-500">
            <ShieldCheck size={16} className="text-indigo-600" aria-hidden />
            Secure checkout and subscription management by Stripe.
          </p>
        </div>

        <section className="mx-auto mt-16 max-w-3xl" aria-labelledby="faq-title">
          <h2 id="faq-title" className="text-center text-2xl font-bold">
            Frequently asked questions
          </h2>
          <div className="mt-6 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-gray-200 bg-white px-5 py-4 transition-shadow open:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {item.q}
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-gray-400 transition-transform duration-300 group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="mt-3 text-sm leading-6 text-gray-500">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <div className="flex w-full flex-col items-center justify-center gap-2 bg-linear-to-r from-[#4a6cf7] to-[#9d6cff] px-5 py-14 text-center text-white">
        <h2 className="text-2xl font-bold">Ready to build your startup?</h2>
        <p className="max-w-md text-sm text-white/80">
          Join founders who turned their ideas into launch-ready businesses.
        </p>
        <button
          type="button"
          onClick={() => choose("PLUS")}
          disabled={Boolean(saving) || PLAN_RANK[current] >= PLAN_RANK.PLUS}
          className="xb mt-5 bg-white text-[#3b4fb8] shadow-lg hover:shadow-xl"
        >
          {PLAN_RANK[current] >= PLAN_RANK.PLUS ? "You're on a paid plan" : "Choose Starter"}
        </button>
      </div>
    </div>
  );
}

export default SubscriptionPage;
