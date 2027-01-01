"use client";
import * as React from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BadgeDollarSign,
  CalendarClock,
  Coins,
  LineChart as LineChartIcon,
  PiggyBank,
  Rocket,
  Scale,
  Tag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { api } from "../../../lib/api";
import {
  apiMessage,
  compactCurrency,
  formatCurrency,
  formatFinancialValue,
} from "../../../lib/format";
import { useStartup } from "../../../components/StartupProvider";
import { toast } from "sonner";
import { useCurrency } from "../../../lib/useCurrency";
import PageLoader from "../../../components/PageLoader";
import {
  ChartTooltip,
  Chip,
  CountUp,
  EmptyNote,
  HeroStat,
  Meter,
  PageHero,
  PALETTE,
  Reveal,
  SectionCard,
} from "../../../components/viz";

type Amount = { category: string; amount: number };
type FinancialPlan = {
  initialInvestment: number;
  breakEvenMonths: number;
  year1Revenue: number;
  year3Revenue: number;
  revenueStreams: { name: string; percent: number; amount: number; note: string }[];
  pricingGroups: { label: string; items: { name: string; value: string }[] }[];
  projection: { month: number; value: number }[];
  fixedCosts: Amount[];
  variableCosts: Amount[];
  breakEvenOrders: number;
  fundingItems: Amount[];
};
type StartupInfo = { id: string; name: string } | null;

function getErrorStatus(error: unknown) {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return undefined;
  }
  const response = error.response;
  if (typeof response !== "object" || response === null || !("status" in response)) {
    return undefined;
  }
  return response.status;
}

const sum = (items: Amount[]) => items.reduce((total, item) => total + (Number(item.amount) || 0), 0);

/** Ranked horizontal bars for a list of amounts. */
function AmountBars({ items, currency, accent }: { items: Amount[]; currency: string; accent?: string }) {
  const max = Math.max(...items.map((item) => Number(item.amount) || 0), 1);
  const sorted = [...items].sort((a, b) => b.amount - a.amount);
  return (
    <ul className="space-y-4">
      {sorted.map((item, index) => (
        <li key={`${item.category}-${index}`}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium text-gray-700">{item.category}</span>
            <span className="shrink-0 font-bold text-gray-900">{formatCurrency(item.amount, "USD", currency)}</span>
          </div>
          <Meter value={item.amount} max={max} color={accent} label={item.category} />
        </li>
      ))}
    </ul>
  );
}

function Donut({
  data,
  centerLabel,
  centerValue,
}: {
  data: { name: string; value: number }[];
  centerLabel: string;
  centerValue: string;
}) {
  return (
    <div className="relative mx-auto h-56 w-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={68} outerRadius={100} paddingAngle={3} cornerRadius={6} stroke="none">
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={PALETTE[index % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip valueFormatter={(value: number) => `${Math.round(value * 10) / 10}%`} />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{centerLabel}</span>
        <span className="text-xl font-extrabold text-gray-900">{centerValue}</span>
      </div>
    </div>
  );
}

function FinancialDashboard({
  plan,
  startup,
  generating,
  onRegenerate,
}: {
  plan: FinancialPlan;
  startup: NonNullable<StartupInfo>;
  generating: boolean;
  onRegenerate: () => void;
}) {
  const currency = useCurrency();
  const [range, setRange] = React.useState<12 | 24 | 36>(36);

  const projection = Array.isArray(plan.projection) ? plan.projection : [];
  const revenueStreams = Array.isArray(plan.revenueStreams) ? plan.revenueStreams : [];
  const fixedCosts = Array.isArray(plan.fixedCosts) ? plan.fixedCosts : [];
  const variableCosts = Array.isArray(plan.variableCosts) ? plan.variableCosts : [];
  const fundingItems = Array.isArray(plan.fundingItems) ? plan.fundingItems : [];
  const pricingGroups = Array.isArray(plan.pricingGroups) ? plan.pricingGroups : [];

  const fixedTotal = sum(fixedCosts);
  const variableTotal = sum(variableCosts);
  const fundingTotal = sum(fundingItems) || plan.initialInvestment;
  const growthMultiple = plan.year1Revenue > 0 ? plan.year3Revenue / plan.year1Revenue : 0;
  // First month where monthly revenue is at least the fixed monthly costs.
  const coverMonth = projection.find((point) => point.value >= fixedTotal && fixedTotal > 0)?.month;
  const visible = projection.filter((point) => point.month <= range);
  const ordersPerMonth = plan.breakEvenMonths > 0 ? Math.ceil(plan.breakEvenOrders / plan.breakEvenMonths) : 0;

  const insights = [
    {
      icon: CalendarClock,
      tone: "indigo" as const,
      title: `Break-even in month ${plan.breakEvenMonths}`,
      body: `Cumulative revenue is expected to repay the ${formatCurrency(plan.initialInvestment, "USD", currency)} setup investment.`,
    },
    {
      icon: TrendingUp,
      tone: "green" as const,
      title: growthMultiple >= 1 ? `${growthMultiple.toFixed(1)}× revenue growth` : "Revenue trend",
      body: `From ${formatCurrency(plan.year1Revenue, "USD", currency)} in year 1 to ${formatCurrency(plan.year3Revenue, "USD", currency)} in year 3.`,
    },
    {
      icon: Scale,
      tone: "amber" as const,
      title: coverMonth ? `Covers fixed costs by month ${coverMonth}` : "Fixed costs outpace early revenue",
      body: `Fixed costs run ${formatCurrency(fixedTotal, "USD", currency)} per month${ordersPerMonth ? `, so about ${ordersPerMonth.toLocaleString()} orders a month are needed on average to break even` : ""}.`,
    },
  ];
  const toneClass = {
    indigo: "from-[#4a6cf7] to-[#7b8ffb]",
    green: "from-emerald-500 to-teal-400",
    amber: "from-amber-500 to-orange-400",
  };

  return (
    <div className="space-y-6 p-4 sm:p-6" data-currency={currency}>
      <Reveal>
        <PageHero
          eyebrow={`Financial plan · ${startup.name}`}
          title="Your numbers, from setup to year three"
          subtitle="Projections, costs and funding in one place. Everything adjusts to your preferred currency."
          actions={
            <button type="button" onClick={onRegenerate} disabled={generating} className="xb xb--sm border-white/25 text-white hover:bg-white/10">
              {generating ? (
                <>
                  <span className="xb-spinner" aria-hidden /> Refreshing…
                </>
              ) : (
                "Regenerate plan"
              )}
            </button>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <HeroStat
              icon={Wallet}
              label="Initial investment"
              value={<CountUp value={plan.initialInvestment} format={(n) => formatCurrency(n, "USD", currency)} />}
              hint="One-time setup cost"
            />
            <HeroStat
              icon={CalendarClock}
              label="Break-even point"
              value={<CountUp value={plan.breakEvenMonths} format={(n) => `${Math.round(n)} months`} />}
              hint={`${Number(plan.breakEvenOrders).toLocaleString()} orders to cover costs`}
            />
            <HeroStat
              icon={Rocket}
              label="Year 1 revenue"
              value={<CountUp value={plan.year1Revenue} format={(n) => formatCurrency(n, "USD", currency)} />}
              hint={`${formatCurrency(plan.year1Revenue / 12, "USD", currency)} a month on average`}
            />
            <HeroStat
              icon={TrendingUp}
              label="Year 3 revenue"
              value={<CountUp value={plan.year3Revenue} format={(n) => formatCurrency(n, "USD", currency)} />}
              hint={growthMultiple >= 1 ? `${growthMultiple.toFixed(1)}× year 1` : undefined}
            />
          </div>
        </PageHero>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-3">
        {insights.map(({ icon: Icon, tone, title, body }, index) => (
          <Reveal key={title} index={index + 1}>
            <article className="flex h-full gap-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-md ${toneClass[tone]}`}>
                <Icon size={20} aria-hidden />
              </span>
              <div>
                <h3 className="font-bold text-gray-900">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-gray-500">{body}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Reveal index={2} className="xl:col-span-2">
          <SectionCard
            title="Revenue projection"
            subtitle="Expected monthly revenue"
            icon={LineChartIcon}
            className="h-full"
            action={
              <div className="inline-flex rounded-xl bg-gray-100 p-1" role="group" aria-label="Chart range">
                {([12, 24, 36] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRange(value)}
                    aria-pressed={range === value}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      range === value ? "bg-white text-indigo-700 shadow-sm" : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {value}M
                  </button>
                ))}
              </div>
            }
          >
            {visible.length ? (
              <>
                <div className="h-80 w-full xl:h-[26rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={visible} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--border-strong)" />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} tickFormatter={(month) => `M${month}`} interval="preserveStartEnd" minTickGap={24} />
                      <YAxis tickLine={false} axisLine={false} width={64} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} tickFormatter={(value) => compactCurrency(value, "USD", currency)} />
                      <Tooltip
                        cursor={{ stroke: "var(--brand-foreground)", strokeDasharray: "4 4" }}
                        content={<ChartTooltip labelFormatter={(month: number) => `Month ${month}`} valueFormatter={(value: number) => formatCurrency(value, "USD", currency)} />}
                      />
                      {fixedTotal > 0 && (
                        <ReferenceLine y={fixedTotal} stroke="var(--status-warning)" strokeDasharray="6 4" label={{ value: "Fixed costs", position: "insideBottomRight", fill: "var(--status-warning)", fontSize: 11 }} />
                      )}
                      {plan.breakEvenMonths <= range && (
                        <ReferenceLine x={plan.breakEvenMonths} stroke="var(--status-success)" strokeDasharray="4 4" label={{ value: "Break-even", position: "top", fill: "var(--status-success)", fontSize: 11 }} />
                      )}
                      <Area type="monotone" dataKey="value" name="Revenue" stroke="var(--chart-1)" strokeWidth={3} fill="url(#revenueFill)" activeDot={{ r: 6, strokeWidth: 3, stroke: "var(--surface-raised)" }} animationDuration={1200} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                  <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 rounded" style={{ backgroundColor: "var(--chart-1)" }} /> Monthly revenue</span>
                  {fixedTotal > 0 && <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 rounded border-t-2 border-dashed border-amber-500" /> Monthly fixed costs</span>}
                  <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 rounded border-t-2 border-dashed border-emerald-500" /> Break-even month</span>
                </div>
              </>
            ) : (
              <EmptyNote>No revenue projection provided.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>

        <Reveal index={3}>
          <SectionCard title="Revenue streams" subtitle="Where income comes from" icon={Coins} className="h-full">
            {revenueStreams.length ? (
              <>
                <Donut
                  data={revenueStreams.map((stream) => ({ name: stream.name, value: Number(stream.percent) || 0 }))}
                  centerLabel="Year 1"
                  centerValue={compactCurrency(plan.year1Revenue, "USD", currency)}
                />
                <ul className="mt-5 space-y-3.5">
                  {revenueStreams.map((stream, index) => (
                    <li key={`${stream.name}-${index}`} className="flex gap-3">
                      <span className="mt-1.5 size-3 shrink-0 rounded-full" style={{ background: PALETTE[index % PALETTE.length] }} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold text-gray-900">{stream.name}</span>
                          <span className="shrink-0 text-sm font-bold text-gray-900">{stream.percent}%</span>
                        </div>
                        <p className="text-sm text-gray-500">{formatCurrency(stream.amount, "USD", currency)} · {stream.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <EmptyNote>No revenue streams provided.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal index={3}>
          <SectionCard
            title="Monthly fixed costs"
            subtitle={`${formatCurrency(fixedTotal, "USD", currency)} every month`}
            icon={PiggyBank}
            className="h-full"
          >
            {fixedCosts.length ? <AmountBars items={fixedCosts} currency={currency} /> : <EmptyNote>No amounts provided.</EmptyNote>}
            {variableCosts.length > 0 && (
              <div className="mt-7 border-t border-gray-100 pt-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">Variable costs</h3>
                  <Chip tone="violet">{formatCurrency(variableTotal, "USD", currency)} per order</Chip>
                </div>
                <AmountBars items={variableCosts} currency={currency} accent="linear-gradient(90deg,#9d6cff,#ec4899)" />
              </div>
            )}
          </SectionCard>
        </Reveal>

        <Reveal index={4}>
          <SectionCard
            title="Funding requirements"
            subtitle={`${formatCurrency(fundingTotal, "USD", currency)} needed to launch`}
            icon={BadgeDollarSign}
            className="h-full"
          >
            {fundingItems.length ? (
              <div className="grid h-full content-center items-center gap-6 sm:grid-cols-[13rem_1fr]">
                <Donut
                  data={fundingItems.map((item) => ({ name: item.category, value: Number(item.amount) || 0 }))}
                  centerLabel="Total"
                  centerValue={compactCurrency(fundingTotal, "USD", currency)}
                />
                <ul className="space-y-3">
                  {fundingItems.map((item, index) => (
                    <li key={`${item.category}-${index}`} className="flex items-center gap-3 text-sm">
                      <span className="size-3 shrink-0 rounded-full" style={{ background: PALETTE[index % PALETTE.length] }} />
                      <span className="min-w-0 flex-1 text-gray-600">{item.category}</span>
                      <span className="shrink-0 font-bold text-gray-900">{formatCurrency(item.amount, "USD", currency)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <EmptyNote>No amounts provided.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Reveal index={4} className="lg:col-span-2">
          <SectionCard title="Pricing strategy" subtitle="What customers and partners pay" icon={Tag} className="h-full">
            {pricingGroups.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {pricingGroups.map((group, index) => (
                  <article key={`${group.label}-${index}`} className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                    <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                      <span className="size-2.5 rounded-full" style={{ background: PALETTE[index % PALETTE.length] }} />
                      {group.label}
                    </h3>
                    <dl className="space-y-3">
                      {group.items.map((item, itemIndex) => (
                        <div key={`${item.name}-${itemIndex}`} className="flex items-baseline justify-between gap-3 border-b border-dashed border-gray-200 pb-3 last:border-0 last:pb-0">
                          <dt className="text-sm text-gray-500">{item.name}</dt>
                          <dd className="text-right font-bold text-gray-900">{formatFinancialValue(item.value, currency)}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyNote>No pricing information provided.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>

        <Reveal index={5}>
          <section className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-lg shadow-emerald-500/20">
            <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/15 blur-2xl" />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-100">Break-even</p>
              <p className="mt-3 text-sm text-emerald-50">Orders needed to cover costs</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight">
                <CountUp value={Number(plan.breakEvenOrders)} /> <span className="text-xl font-bold">orders</span>
              </p>
            </div>
            <div className="relative mt-8">
              <div className="mb-2 flex justify-between text-xs font-semibold text-emerald-50">
                <span>Month 0</span>
                <span>Month {plan.breakEvenMonths} of 36</span>
              </div>
              <Meter value={plan.breakEvenMonths} max={36} color="#ffffff" height="h-2.5" trackClass="bg-white/25" label="Break-even month" />
              {ordersPerMonth > 0 && (
                <p className="mt-3 text-sm text-emerald-50">About {ordersPerMonth.toLocaleString()} orders a month on average.</p>
              )}
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}

function FinancialsPage() {
  const { startup, loading: startupLoading } = useStartup() as { startup: StartupInfo; loading: boolean };
  const [plan, setPlan] = React.useState<FinancialPlan | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [generating, setGenerating] = React.useState(false);
  const [error, setError] = React.useState("");
  const [retryCount, setRetryCount] = React.useState(0);
  const startupId = startup?.id;

  React.useEffect(() => {
    if (!startupId) return undefined;
    let active = true;
    async function loadPlan() {
      try {
        const response = await api.get(`/startups/${startupId}/financials`);
        if (active) {
          setPlan(response.data);
          setError("");
        }
      } catch (requestError) {
        if (!active) return;
        if (getErrorStatus(requestError) === 404) {
          setPlan(null);
          setError("");
        } else {
          setError(apiMessage(requestError, "Could not load financial plan"));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPlan();
    return () => {
      active = false;
    };
  }, [startupId, retryCount]);

  function retryLoad() {
    setLoading(true);
    setRetryCount((count) => count + 1);
  }

  async function generatePlan() {
    if (!startup?.id || generating) return;
    setGenerating(true);
    setError("");
    try {
      const response = await api.post(`/startups/${startup.id}/financials/generate`, {});
      setPlan(response.data);
      toast.success("Financial plan generated");
    } catch (requestError) {
      const message = apiMessage(requestError, "Could not generate financial plan");
      setError(message);
      toast.error(message);
    } finally {
      setGenerating(false);
    }
  }

  if (startupLoading) return <PageLoader label="Loading your startup..." />;

  if (!startup) {
    return (
      <section className="m-5 rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Create a startup to build financials</h1>
        <p className="mt-2 text-sm text-gray-500">Your financial plan will be available as soon as you create a startup.</p>
        <Link href="/main" className="xb xb--primary mt-5">Create your startup</Link>
      </section>
    );
  }

  if (loading) return <PageLoader label="Loading financial plan..." />;

  if (error && !plan) {
    return (
      <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        <p>{error}</p>
        <button className="xb xb--outline xb--sm mt-3" onClick={retryLoad}>Try again</button>
      </div>
    );
  }

  if (!plan) {
    return (
      <section className="m-5 rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-white shadow-lg shadow-indigo-500/30">
          <LineChartIcon size={26} aria-hidden />
        </span>
        <h1 className="mt-5 text-xl font-bold">Your financial plan is not ready yet</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
          Generate projections, pricing, costs and funding requirements for {startup.name}.
        </p>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button type="button" onClick={generatePlan} disabled={generating} className="xb xb--primary mt-6">
          {generating ? (<><span className="xb-spinner" aria-hidden /> Generating…</>) : "Generate financial plan"}
        </button>
      </section>
    );
  }

  return <FinancialDashboard plan={plan} startup={startup} generating={generating} onRegenerate={generatePlan} />;
}

export default FinancialsPage;
