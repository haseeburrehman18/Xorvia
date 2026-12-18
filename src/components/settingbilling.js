"use client";

import React, { useState } from "react";
import {
  Check,
  CreditCard,
  ExternalLink,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useStartup } from "./StartupProvider";
import { api } from "../lib/api";
import { apiMessage } from "../lib/format";
import { toast } from "sonner";
import { formatCurrency } from "../lib/format";
import { useCurrency } from "../lib/useCurrency";

const PLAN_COPY = {
  FREE: {
    name: "Free Plan",
    price: 0,
    features: ["Core startup workspace", "Basic business insights"],
  },
  PLUS: {
    name: "Starter Plan",
    price: 39,
    features: ["Advanced startup tools", "Export-ready documents"],
  },
  STARTER: {
    name: "Starter Plan",
    price: 39,
    features: ["Advanced startup tools", "Export-ready documents"],
  },
  PRO: {
    name: "Pro Plan",
    price: 99,
    features: ["Full AI workspace", "Priority generation", "Advanced insights"],
  },
};

function Settingbilling() {
  const currency = useCurrency();
  const { user } = useStartup();
  const [saving, setSaving] = useState(false);
  const plan = PLAN_COPY[user?.plan] || PLAN_COPY.FREE;

  async function openPortal() {
    if (user?.plan === "FREE" || saving) return;
    setSaving(true);
    try {
      const response = await api.post("/billing/portal", {
        returnUrl: `${window.location.origin}/app/setting?tab=billing`,
      });
      if (!response.data?.url) {
        throw new Error("Stripe did not return a billing link");
      }
      window.location.assign(response.data.url);
    } catch (error) {
      toast.error(apiMessage(error, "Could not open the billing portal"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-5 sm:p-7 lg:p-8" data-currency={currency}>
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
          Subscription
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">
          Billing & payments
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Review your plan and securely manage payments through Stripe.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-purple-50 to-white dark:border-indigo-900/60 dark:from-indigo-950/60 dark:via-slate-950 dark:to-slate-950">
          <div className="p-6 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                  Current plan
                </span>
                <h3 className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Billed monthly
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-3xl font-bold text-indigo-700 dark:text-indigo-300">
                  {formatCurrency(plan.price, "USD", currency)}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  / month
                </p>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {plan.features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 text-white">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  {feature}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 border-t border-indigo-100/80 p-5 dark:border-indigo-900/60 sm:px-7">
            <Link
              href="/app/Subscription"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20"
            >
              Change plan
              <ExternalLink size={15} />
            </Link>
            <button
              type="button"
              onClick={openPortal}
              disabled={saving || user?.plan === "FREE"}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {saving ? "Opening..." : "Manage subscription"}
            </button>
          </div>
        </div>

        <aside className="space-y-4">
          <InfoCard
            icon={CreditCard}
            title="Payment method"
            description="Payment details are securely managed by Stripe."
            action="Update"
            onClick={openPortal}
            disabled={saving || user?.plan === "FREE"}
          />
          <InfoCard
            icon={ReceiptText}
            title="Billing history"
            description="Download invoices and receipts from your billing portal."
            action="View invoices"
            onClick={openPortal}
            disabled={saving || user?.plan === "FREE"}
          />
          <div className="flex gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <ShieldCheck className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-300" size={19} />
            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
              Secure checkout and subscription management are handled by Stripe.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, title, description, action, onClick, disabled }) {
  return (
    <div className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300">
        <Icon size={19} />
      </div>
      <h3 className="mt-4 font-bold text-slate-950 dark:text-white">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
        {description}
      </p>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="mt-4 text-sm font-bold text-indigo-700 hover:text-indigo-800 disabled:cursor-not-allowed disabled:opacity-50 dark:text-indigo-300"
      >
        {action}
      </button>
    </div>
  );
}

export default Settingbilling;
