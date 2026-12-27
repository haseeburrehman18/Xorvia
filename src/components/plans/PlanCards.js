"use client";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { formatCurrency } from "../../lib/format";
import { useCurrency } from "../../lib/useCurrency";

export const PLAN_RANK = { FREE: 0, PLUS: 1, PRO: 2 };

const PLANS = [
  {
    code: "FREE",
    name: "Free",
    price: 0,
    tagline: "Perfect for exploring the platform",
    heading: "What's included",
    features: [
      "1 startup idea",
      "Basic validation report",
      "Simple business plan outline",
      "Brand name suggestions",
      "Community support",
    ],
    cta: { current: "Current plan", onboarding: "Continue with Free", upgrade: "Get started free" },
  },
  {
    code: "PLUS",
    name: "Starter",
    price: 9,
    tagline: "For serious founders ready to launch",
    heading: "Everything in Free, plus",
    badge: "Most popular",
    features: [
      "5 startup ideas",
      "Complete validation and market research",
      "Full business plan with financials",
      "Brand identity and AI logo design",
      "Website structure and copy",
      "Marketing strategy",
      "Launch roadmap",
      "Email support",
    ],
    cta: { current: "Current plan", onboarding: "Continue with Starter", upgrade: "Upgrade to Starter" },
  },
  {
    code: "PRO",
    name: "Pro",
    price: 99,
    tagline: "For agencies and serial entrepreneurs",
    heading: "Everything in Starter, plus",
    dark: true,
    features: [
      "20 startup ideas",
      "Advanced AI customisation",
      "Competitive deep-dive analysis",
      "Custom brand guidelines",
      "Export to Webflow and HTML",
      "Growth and scaling strategies",
      "Priority support",
      "Team collaboration (5 seats)",
      "API access",
    ],
    cta: { current: "Current plan", onboarding: "Continue with Pro", upgrade: "Upgrade to Pro" },
  },
];

function PlanButton({ plan, state, busy, disabled, onClick, mode }) {
  const label = state.current ? plan.cta.current : plan.cta[mode];
  const variant = state.current
    ? "xb--current"
    : plan.dark
      ? "xb--light"
      : plan.badge
        ? "xb--primary"
        : "xb--outline";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={busy}
      className={`xb xb--full ${variant}`}
    >
      {busy ? (
        <>
          <span className="xb-spinner" aria-hidden />
          Please wait…
        </>
      ) : state.current ? (
        <>
          <Check size={17} strokeWidth={3} aria-hidden />
          {label}
        </>
      ) : state.included ? (
        "Included in your plan"
      ) : (
        <>
          {label}
          <ArrowRight size={17} className="xb-arrow" aria-hidden />
        </>
      )}
    </button>
  );
}

/**
 * The three plan cards. Cards share one grid row and stretch to equal height,
 * so the price, feature list and button always line up across columns.
 *
 * mode "upgrade": existing users, plans below the current one are disabled.
 * mode "onboarding": new users pick their first plan.
 */
export default function PlanCards({ current = null, mode = "upgrade", savingPlan = "", onSelect }) {
  const currency = useCurrency();
  const currentRank = current ? PLAN_RANK[current] ?? 0 : -1;

  return (
    <div className="grid items-stretch gap-6 pt-4 md:grid-cols-2 xl:grid-cols-3" data-currency={currency}>
      {PLANS.map((plan) => {
        const rank = PLAN_RANK[plan.code];
        const state = {
          current: current === plan.code,
          included: currentRank > rank,
        };
        const busy = savingPlan === plan.code;
        const disabled = state.current || state.included || Boolean(savingPlan);
        return (
          <article
            key={plan.code}
            className={`relative flex flex-col rounded-3xl border p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl ${
              plan.dark
                ? "border-slate-700 bg-[#18202F] text-white"
                : plan.badge
                  ? "border-transparent bg-white text-slate-900 shadow-lg shadow-indigo-500/10 ring-2 ring-[#4a6cf7]"
                  : "border-gray-200 bg-white text-slate-900"
            }`}
          >
            {plan.badge && (
              <span className="absolute left-1/2 top-0 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-linear-to-r from-[#4a6cf7] to-[#9d6cff] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md">
                <Sparkles size={13} aria-hidden />
                {plan.badge}
              </span>
            )}

            <header>
              <h2 className="text-xl font-bold">{plan.name}</h2>
              <p className={`mt-1 min-h-10 text-sm ${plan.dark ? "text-slate-400" : "text-gray-500"}`}>
                {plan.tagline}
              </p>
            </header>

            <p className="mt-5 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold tracking-tight">
                {formatCurrency(plan.price, "USD", currency)}
              </span>
              <span className={`text-sm font-medium ${plan.dark ? "text-slate-400" : "text-gray-500"}`}>
                /month
              </span>
            </p>

            <div className="mt-6">
              <PlanButton
                plan={plan}
                state={state}
                busy={busy}
                disabled={disabled}
                mode={mode}
                onClick={() => onSelect?.(plan.code)}
              />
            </div>

            <div className={`my-6 h-px ${plan.dark ? "bg-white/10" : "bg-gray-200"}`} />

            <h3 className="text-sm font-bold">{plan.heading}</h3>
            <ul className="mt-4 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm">
                  <span
                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
                      plan.dark ? "bg-emerald-400/15 text-emerald-300" : "bg-emerald-50 text-emerald-600"
                    }`}
                  >
                    <Check size={12} strokeWidth={3.5} aria-hidden />
                  </span>
                  <span className={plan.dark ? "text-slate-300" : "text-gray-600"}>{feature}</span>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
