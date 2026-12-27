"use client";
import { CheckCircle2, Cpu, Database, KeyRound, Mail, RefreshCw, ShieldCheck, Sparkles, Wallet, XCircle } from "lucide-react";
import { AdminHeader } from "../../../components/admin/ui";
import { Reveal, SectionCard } from "../../../components/viz";
import { formatUptime } from "../../../lib/adminFormat";
import { useAdminData } from "../../../lib/useAdminData";

const INTEGRATIONS = [
  { key: "email", label: "Email delivery", icon: Mail, detail: "Verification codes, sign-in codes, password resets and welcome emails", fix: "Set GOOGLE_APP_EMAIL and GOOGLE_APP_PASSWORD (a Google app password)." },
  { key: "gemini", label: "AI generation", icon: Sparkles, detail: "Gemini builds every plan, brand and logo", fix: "Set GEMINI_API_KEY." },
  { key: "stripe", label: "Stripe payments", icon: Wallet, detail: "Checkout and subscription management", fix: "Set STRIPE_SECRET_KEY and the STRIPE_PLUS_PRICE_ID / STRIPE_PRO_PRICE_ID values." },
  { key: "stripeWebhook", label: "Stripe webhook", icon: ShieldCheck, detail: "Keeps plans in sync when payments change", fix: "Set STRIPE_WEBHOOK_SECRET and point Stripe at /billing/webhook." },
  { key: "googleOAuth", label: "Google sign-in", icon: KeyRound, detail: "Continue with Google", fix: "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET." },
];

function Status({ ok }) {
  return ok ? (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600"><CheckCircle2 size={17} aria-hidden /> Connected</span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600"><XCircle size={17} aria-hidden /> Not configured</span>
  );
}

export default function SystemPage() {
  const { data, error, loading, reload } = useAdminData("/admin/system");
  const runtime = data?.runtime;

  return (
    <>
      <Reveal>
        <AdminHeader
          title="System"
          description="Service health and configuration. Secrets are never shown, only whether they are set."
          actions={
            <button type="button" onClick={reload} disabled={loading} className="xb xb--outline xb--sm">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} aria-hidden /> Refresh
            </button>
          }
        />
      </Reveal>

      {error && !data && <p className="rounded-3xl border border-rose-200 bg-white p-6 text-sm text-rose-700" role="alert">{error}</p>}

      {data && (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            <Reveal index={1}>
              <SectionCard title="Database" icon={Database} className="h-full">
                <p className={`text-3xl font-extrabold ${data.database.ok ? "text-emerald-600" : "text-rose-600"}`}>{data.database.ok ? "Healthy" : "Down"}</p>
                <p className="mt-1 text-sm text-gray-500">Round trip {data.database.latencyMs} ms</p>
              </SectionCard>
            </Reveal>
            <Reveal index={2}>
              <SectionCard title="Runtime" icon={Cpu} className="h-full">
                <dl className="space-y-2 text-sm">
                  {[
                    ["Environment", runtime.environment],
                    ["Node", runtime.node],
                    ["Uptime", formatUptime(runtime.uptimeSeconds)],
                    ["Memory", `${runtime.memoryMb} MB (heap ${runtime.heapUsedMb} MB)`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3">
                      <dt className="text-gray-500">{label}</dt>
                      <dd className="font-semibold text-gray-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </SectionCard>
            </Reveal>
            <Reveal index={3}>
              <SectionCard title="AI model" icon={Sparkles} className="h-full">
                <p className="break-all text-xl font-extrabold text-gray-900">{runtime.geminiModel || "Default"}</p>
                <p className="mt-1 text-sm text-gray-500">Frontend: {data.frontendUrl || "not set"}</p>
              </SectionCard>
            </Reveal>
          </div>

          <Reveal index={3}>
            <SectionCard title="Integrations" subtitle="Everything the platform depends on" icon={ShieldCheck}>
              <ul className="divide-y divide-gray-100">
                {INTEGRATIONS.map(({ key, label, icon: Icon, detail, fix }) => {
                  const ok = Boolean(data.integrations[key]);
                  return (
                    <li key={key} className="flex flex-wrap items-center gap-4 py-4">
                      <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${ok ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                        <Icon size={20} aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-gray-900">{label}</p>
                        <p className="text-sm text-gray-500">{detail}</p>
                        {!ok && <p className="mt-1 text-sm font-medium text-rose-600">{fix}</p>}
                      </div>
                      <Status ok={ok} />
                    </li>
                  );
                })}
              </ul>
            </SectionCard>
          </Reveal>
        </>
      )}
    </>
  );
}
