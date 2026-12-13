"use client";
import React, { useState } from "react";
import Freeplan from "../../../components/freeplan";
import Starterplan from "../../../components/starterplan";
import Proplan from "../../../components/proplan";
import { useStartup } from "../../../components/StartupProvider";
import { api } from "../../../lib/api";
import { apiMessage } from "../../../lib/format";
import { toast } from "sonner";
import { formatCurrency } from "../../../lib/format";
import { useCurrency } from "../../../lib/useCurrency";
import { beginCheckout, normalizePlan } from "../../../lib/billing";

function SubscriptionPage() {
  const currency = useCurrency();
  const { user, reload } = useStartup();
  const [saving, setSaving] = useState("");
  const current = normalizePlan(user?.plan || "FREE");
  const planRank = { FREE: 0, PLUS: 1, PRO: 2 };

  async function choose(plan) {
    const target = normalizePlan(plan);
    if (saving || target === current) return;
    if ((planRank[target] ?? 0) < (planRank[current] ?? 0)) {
      toast.error("You can only move to the same or a higher plan.");
      return;
    }
    setSaving(plan);
    try {
      if (plan === "FREE") {
        if (current === "FREE") return;
        const response = await api.post("/billing/portal", {
          returnUrl: `${window.location.origin}/app/setting?tab=billing`,
        });
        if (response.data?.url) window.location.assign(response.data.url);
        else throw new Error("Stripe did not return a billing link");
      } else {
        const result = await beginCheckout(plan);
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
    <div data-currency={currency}>
      <div className="px-5 py-8 sm:px-7 lg:px-10">
        <div className="flex flex-col gap-2 justify-center items-center">
          <h1 className="font-bold text-[34px]">Simple, Transparent Pricing</h1>
          <p className="text-sm text-gray-500 font-semibold ">
            Choose the plan that fits your startup journey. No hidden fees,
            cancel anytime.
          </p>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <Freeplan current={current === "FREE"} locked={planRank.FREE < planRank[current]} onSelect={() => choose("FREE")} price={formatCurrency(0, "USD", currency)} />
          <Starterplan
            current={current === "PLUS"}
            locked={planRank.PLUS < planRank[current]}
            onSelect={() => choose("STARTER")}
            price={formatCurrency(39, "USD", currency)}
          />
          <Proplan current={current === "PRO"} locked={planRank.PRO < planRank[current]} onSelect={() => choose("PRO")} price={formatCurrency(99, "USD", currency)} />
        </div>
        <h1 className="flex justify-center items-center font-bold  text-[24px] my-10">
          Frequently Asked Questions
        </h1>
        <div className="grid grid-rows-5 gap-5 justify-center mb-10">
          <div className="rounded-lg p-4 bg-[#ebf0f5]">
            <h1 className="font-bold">Can i switch plans anytime?</h1>
            <p className="font-semibold text-gray-500 text-sm mt-1.5">
              Upgrade from this page. Manage billing details or cancel in the Stripe billing portal.
            </p>
          </div>
          <div className="rounded-lg p-4 bg-[#ebf0f5]">
            <h1 className="font-bold">Is there a free trial?</h1>
            <p className="font-semibold text-gray-500 text-sm mt-1.5">
              The Free plan is available without payment. Paid plans start after checkout is completed.
            </p>
          </div>
          <div className="rounded-lg p-4 bg-[#ebf0f5]">
            <h1 className="font-bold">What payment method do you accept?</h1>
            <p className="font-semibold text-gray-500 text-sm mt-1.5">
              Available payment methods are shown in Stripe Checkout and depend on your location.
            </p>
          </div>
          <div className="rounded-lg p-4 bg-[#ebf0f5]">
            <h1 className="font-bold">Can i get a refund?</h1>
            <p className="font-semibold text-gray-500 text-sm mt-1.5">
              Contact support if you need help with a billing issue.
            </p>
          </div>
          <div className="rounded-lg p-4 bg-[#ebf0f5]">
            <h1 className="font-bold">Do you offers discount for annual plans?</h1>
            <p className="font-semibold text-gray-500 text-sm mt-1.5">
              Paid subscriptions are billed monthly.
            </p>
          </div>
        </div>
      </div>
      <div className="py-15 flex flex-col gap-2 justify-center items-center bg-linear-to-r from-[#15ccbd] to-[#17b7d0] w-full text-white">
        <h1 className="font-bold text-[22px]">Ready To Build Your Startup?</h1>
        <p className="text-sm text-white opacity-70 font-semibold ">
          Join thousands of founders who have turned their ideas into
          successful businesses
        </p>
        <button
          className="px-5 py-2 rounded-lg bg-white font-semibold text-[#21A09B] text-md mt-5 shadow-lg"
          onClick={() => choose("STARTER")}
        >
          Choose Starter
        </button>
      </div>
    </div>
  );
}

export default SubscriptionPage;
