"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, LogOut, ShieldCheck } from "lucide-react";
import PlanCards from "./plans/PlanCards";
import PageLoader from "./PageLoader";
import { api } from "../lib/api";
import { apiMessage } from "../lib/format";
import { beginCheckout } from "../lib/billing";
import { chooseFreePlan, setPlanPending } from "../lib/actions/auth";
import { signOutToHome } from "../lib/clientActions";
import { resolveDestination } from "../lib/postLogin";

const STEPS = ["Account created", "Email verified", "Choose your plan"];

/**
 * Required step after signup (email or Google). There is no way to dismiss
 * it: the backend rejects workspace requests until a plan is confirmed.
 */
export default function ChoosePlan() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get("/user");
        if (!active) return;
        if (data.planChosen !== false) {
          // Already done (for example in another tab): carry on to the app.
          await setPlanPending(false);
          router.replace(await resolveDestination());
          return;
        }
        setUser(data);
      } catch (loadError) {
        if (active) setError(apiMessage(loadError, "We couldn't load your account."));
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  async function choose(plan) {
    if (saving) return;
    setSaving(plan);
    setError("");
    try {
      if (plan === "FREE") {
        const result = await chooseFreePlan();
        if (!result.success) throw new Error(result.message);
        toast.success("You're on the Free plan");
        router.replace("/main");
        return;
      }
      await beginCheckout(plan); // redirects to Stripe Checkout
    } catch (planError) {
      const message = apiMessage(planError, "Could not start checkout. Please try again.");
      setError(message);
      toast.error(message);
    } finally {
      setSaving("");
    }
  }

  if (!user && !error) return <PageLoader label="Preparing your plans..." />;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <section className="relative overflow-hidden bg-linear-to-br from-[#090a0f] via-[#111827] to-[#3d5ee8] px-5 pb-28 pt-6 text-white sm:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_90%_100%,rgba(157,108,255,0.35),transparent_70%)]" />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between">
          <span className="flex items-center gap-3">
            <Image src="/images/logo-mark.png" alt="" width={40} height={37} priority />
            <span className="text-2xl font-bold tracking-tight">Xorvia</span>
          </span>
          <div className="flex items-center gap-3">
            {user?.email && <span className="hidden text-sm text-indigo-200 sm:inline">{user.email}</span>}
            <button
              type="button"
              onClick={() => signOutToHome()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <LogOut size={15} aria-hidden /> Sign out
            </button>
          </div>
        </div>

        <div className="relative mx-auto mt-12 max-w-3xl text-center">
          <ol className="mx-auto mb-8 flex max-w-xl items-center justify-center gap-2 text-xs font-semibold sm:gap-3 sm:text-sm" aria-label="Signup progress">
            {STEPS.map((label, index) => {
              const done = index < STEPS.length - 1;
              return (
                <li key={label} className="flex items-center gap-2 sm:gap-3">
                  <span
                    className={`flex size-6 items-center justify-center rounded-full text-xs ${
                      done ? "bg-emerald-400 text-emerald-950" : "bg-white text-indigo-700 ring-4 ring-white/20"
                    }`}
                  >
                    {done ? <Check size={14} strokeWidth={3.5} aria-hidden /> : index + 1}
                  </span>
                  <span className={done ? "text-indigo-200" : "text-white"}>{label}</span>
                  {index < STEPS.length - 1 && <span className="hidden h-px w-6 bg-white/25 sm:block" aria-hidden />}
                </li>
              );
            })}
          </ol>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}. Pick your plan
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-indigo-100/90 sm:text-lg">
            Start free and upgrade whenever you need more. Your plan decides how many startups you can build and which tools you unlock.
          </p>
        </div>
      </section>

      <section className="relative mx-auto -mt-16 max-w-6xl px-5 pb-16 sm:px-8">
        {error && (
          <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <PlanCards mode="onboarding" savingPlan={saving} onSelect={choose} />
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm text-slate-500 dark:text-slate-400">
          <ShieldCheck size={16} className="text-indigo-600" aria-hidden />
          Secure payments by Stripe. Cancel or change plan any time from Billing settings.
        </p>
      </section>
    </main>
  );
}
