"use client";
import React from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Flag,
  Gauge,
  Layers,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { StartupGate } from "../../../components/StartupProvider";
import { compactCurrency, formatCurrency } from "../../../lib/format";
import { useCurrency } from "../../../lib/useCurrency";
import {
  ChartTooltip,
  Chip,
  CountUp,
  EmptyNote,
  HeroStat,
  LEVEL_TONE,
  Meter,
  PageHero,
  Reveal,
  SectionCard,
  parseMetric,
} from "../../../components/viz";

const IMPACT_LEVEL = { High: 3, Medium: 2, Low: 1 };
const SEVERITY_STYLE = {
  High: { border: "border-l-rose-500", icon: "bg-rose-50 text-rose-600" },
  Medium: { border: "border-l-amber-500", icon: "bg-amber-50 text-amber-600" },
  Low: { border: "border-l-emerald-500", icon: "bg-emerald-50 text-emerald-600" },
};

/** How far a KPI has travelled from its current value to its target, 0 to 100, or null if not numeric. */
function kpiProgress(current, target) {
  const from = parseMetric(current);
  const to = parseMetric(target);
  if (from === null || to === null || from === to) return null;
  // Targets below the current value (churn, cost per customer) are "lower is better".
  const ratio = to > from ? from / to : to / from;
  return Math.max(2, Math.min(100, Math.round(ratio * 100)));
}

function ImpactDots({ impact }) {
  const level = IMPACT_LEVEL[impact] ?? 2;
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${impact} impact`}>
      {[1, 2, 3].map((dot) => (
        <span key={dot} className={`h-2 w-5 rounded-full ${dot <= level ? "bg-linear-to-r from-[#4a6cf7] to-[#9d6cff]" : "bg-gray-200"}`} />
      ))}
    </span>
  );
}

function GrowthPage({ plan }) {
  const currency = useCurrency();
  const trajectory = [...(plan?.trajectory || [])].sort((a, b) => a.year - b.year);
  const levers = plan?.levers || [];
  const kpis = plan?.kpis || [];
  const phases = plan?.phases || [];
  const risks = plan?.risks || [];

  if (!plan) {
    return (
      <div className="p-4 sm:p-6">
        <EmptyNote>Your growth plan will appear here once it has been generated.</EmptyNote>
      </div>
    );
  }

  const last = trajectory[trajectory.length - 1];
  const totalInvestment = phases.reduce((sum, phase) => sum + (Number(phase.investment) || 0), 0);
  const maxInvestment = Math.max(...phases.map((phase) => Number(phase.investment) || 0), 1);
  const chartData = trajectory.map((year) => ({
    label: `Year ${year.year}`,
    revenue: Number(year.revenue) || 0,
    customers: Number(year.customers) || 0,
  }));
  const riskCounts = ["High", "Medium", "Low"].map((level) => ({ level, count: risks.filter((risk) => risk.severity === level).length }));

  return (
    <div className="space-y-6 p-4 sm:p-6" data-currency={currency}>
      <Reveal>
        <PageHero
          eyebrow="Growth and scaling"
          title="From first customers to a three-year footprint"
          subtitle="Revenue and customer targets, the levers that move them, and the risks to watch."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <HeroStat icon={TrendingUp} label={`Year ${last?.year ?? 3} revenue`} value={<CountUp value={last?.revenue ?? 0} format={(n) => formatCurrency(n, "USD", currency)} />} hint="Target at the end of the plan" />
            <HeroStat icon={Users} label="Customers" value={<CountUp value={last?.customers ?? 0} />} hint={`By year ${last?.year ?? 3}`} />
            <HeroStat icon={Building2} label="Cities" value={<CountUp value={last?.cities ?? 0} />} hint="Markets served" />
            <HeroStat icon={Wallet} label="Scaling investment" value={<CountUp value={totalInvestment} format={(n) => formatCurrency(n, "USD", currency)} />} hint={`Across ${phases.length} phases`} />
          </div>
        </PageHero>
      </Reveal>

      <Reveal index={1}>
        <SectionCard title="Growth trajectory" subtitle="Revenue (bars) and customers (line) by year" icon={TrendingUp}>
          {chartData.length ? (
            <>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-2)" />
                        <stop offset="100%" stopColor="var(--chart-1)" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--border-strong)" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 13, fill: "var(--text-secondary)", fontWeight: 600 }} />
                    <YAxis yAxisId="revenue" tickLine={false} axisLine={false} width={64} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} tickFormatter={(value) => compactCurrency(value, "USD", currency)} />
                    <YAxis yAxisId="customers" orientation="right" tickLine={false} axisLine={false} width={48} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} tickFormatter={(value) => Intl.NumberFormat("en-US", { notation: "compact" }).format(value)} />
                    <Tooltip
                      cursor={{ fill: "var(--brand-muted)" }}
                      content={<ChartTooltip valueFormatter={(value, entry) => (entry.dataKey === "revenue" ? formatCurrency(value, "USD", currency) : Number(value).toLocaleString())} />}
                    />
                    <Bar yAxisId="revenue" dataKey="revenue" name="Revenue" fill="url(#barFill)" radius={[12, 12, 4, 4]} maxBarSize={88} animationDuration={1000} />
                    <Line yAxisId="customers" type="monotone" dataKey="customers" name="Customers" stroke="var(--chart-4)" strokeWidth={3} dot={{ r: 5, strokeWidth: 3, stroke: "var(--surface-raised)", fill: "var(--chart-4)" }} animationDuration={1200} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {trajectory.map((year, index) => {
                  const previous = trajectory[index - 1];
                  const growth = previous && previous.revenue > 0 ? Math.round(((year.revenue - previous.revenue) / previous.revenue) * 100) : null;
                  return (
                    <article key={year.year} className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900">Year {year.year}</h3>
                        {growth !== null && (
                          <Chip tone="green"><ArrowUpRight size={13} aria-hidden /> {growth.toLocaleString()}% YoY</Chip>
                        )}
                      </div>
                      <p className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900">{formatCurrency(year.revenue, "USD", currency)}</p>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Revenue</p>
                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="font-bold text-gray-900">{Number(year.customers || 0).toLocaleString()}</p>
                          <p className="text-xs text-gray-500">Customers</p>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{year.cities}</p>
                          <p className="text-xs text-gray-500">Cities</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <EmptyNote>Growth figures will appear after this plan is generated.</EmptyNote>
          )}
        </SectionCard>
      </Reveal>

      <Reveal index={2}>
        <SectionCard title="Key growth levers" subtitle="What to do first to move the numbers" icon={Lightbulb}>
          <div className="grid gap-4 lg:grid-cols-2">
            {levers.map((lever, index) => (
              <article key={lever.title} className="group rounded-2xl border border-gray-100 bg-gray-50 p-5 transition-all duration-300 hover:border-indigo-200 hover:bg-white hover:shadow-lg">
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-lg font-extrabold text-white shadow-md">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-gray-900">{lever.title}</h3>
                      <span className="flex items-center gap-2 text-xs font-semibold text-gray-500">{lever.impact} impact <ImpactDots impact={lever.impact} /></span>
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-gray-500">{lever.description}</p>
                  </div>
                </div>
                {(lever.actionItems || []).length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-dashed border-gray-200 pt-4">
                    {lever.actionItems.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-gray-600">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-indigo-500" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
            {!levers.length && <EmptyNote>No growth levers yet.</EmptyNote>}
          </div>
        </SectionCard>
      </Reveal>

      <Reveal index={3}>
        <SectionCard title="Key performance indicators" subtitle="Where you are, where you are headed" icon={Gauge}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {kpis.map((group) => (
              <article key={group.category} className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <h3 className="mb-4 font-bold text-gray-900">{group.category}</h3>
                <ul className="space-y-5">
                  {(group.metrics || []).map((metric) => {
                    const progress = kpiProgress(metric.current, metric.target);
                    return (
                      <li key={metric.name}>
                        <p className="text-sm font-semibold text-gray-700">{metric.name}</p>
                        <div className="mt-1.5 flex items-baseline justify-between text-sm">
                          <span className="font-bold text-gray-900">{metric.current}</span>
                          <span className="flex items-center gap-1 font-semibold text-indigo-600"><Flag size={13} aria-hidden /> {metric.target}</span>
                        </div>
                        {progress !== null && <div className="mt-2"><Meter value={progress} height="h-1.5" label={`${metric.name} progress to target`} /></div>}
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
            {!kpis.length && <EmptyNote>No KPIs yet.</EmptyNote>}
          </div>
        </SectionCard>
      </Reveal>

      <Reveal index={4}>
        <SectionCard title="Scaling strategy by phase" subtitle="Investment and objectives, step by step" icon={Layers}>
          <ol className="relative grid gap-4 lg:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
            {phases.map((phase, index) => (
              <li key={phase.name} className="relative">
                <article className="flex h-full flex-col rounded-2xl border border-gray-100 bg-gray-50 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#0db7be] to-[#4a6cf7] text-sm font-extrabold text-white shadow">{index + 1}</span>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-gray-900">{phase.name}</h3>
                      {phase.months && <p className="text-xs font-semibold text-gray-500">{phase.months}</p>}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-gray-500">{phase.objective}</p>
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-baseline justify-between text-sm">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Investment</span>
                      <span className="font-bold text-gray-900">{formatCurrency(phase.investment, "USD", currency)}</span>
                    </div>
                    <Meter value={Number(phase.investment) || 0} max={maxInvestment} color="linear-gradient(90deg,#0db7be,#4a6cf7)" label={`${phase.name} investment`} />
                  </div>
                  <ul className="mt-4 space-y-2 border-t border-dashed border-gray-200 pt-4">
                    {(phase.keyObjectives || []).map((objective) => (
                      <li key={objective} className="flex items-start gap-2.5 text-sm text-gray-600">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#0db7be]" aria-hidden />
                        {objective}
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
          {!phases.length && <EmptyNote>No scaling phases yet.</EmptyNote>}
        </SectionCard>
      </Reveal>

      <Reveal index={5}>
        <SectionCard
          title="Risk mitigation"
          subtitle="What could go wrong and how to respond"
          icon={ShieldAlert}
          action={
            <div className="flex flex-wrap gap-2">
              {riskCounts.filter((entry) => entry.count > 0).map((entry) => (
                <Chip key={entry.level} tone={LEVEL_TONE[entry.level]}>{entry.count} {entry.level.toLowerCase()}</Chip>
              ))}
            </div>
          }
        >
          <div className="grid gap-4 lg:grid-cols-2">
            {risks.map((risk) => {
              const style = SEVERITY_STYLE[risk.severity] || SEVERITY_STYLE.Medium;
              return (
                <article key={risk.description} className={`rounded-2xl border border-l-4 border-gray-100 bg-gray-50 p-5 ${style.border}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${style.icon}`}><ShieldAlert size={16} aria-hidden /></span>
                      <h3 className="font-bold leading-snug text-gray-900">{risk.description}</h3>
                    </div>
                    <Chip tone={LEVEL_TONE[risk.severity] || "slate"}>{risk.severity}</Chip>
                  </div>
                  <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-900">
                    <ShieldCheck size={16} className="mt-1 shrink-0 text-emerald-600" aria-hidden />
                    <span><strong className="font-semibold">Mitigation:</strong> {risk.mitigation}</span>
                  </p>
                </article>
              );
            })}
            {!risks.length && <EmptyNote>No risks listed.</EmptyNote>}
          </div>
        </SectionCard>
      </Reveal>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup }) => <GrowthPage plan={startup.growthPlan} />}
    </StartupGate>
  );
}
