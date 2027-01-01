"use client";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  CircleDollarSign,
  CreditCard,
  Rocket,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { ChartTooltip, CountUp, EmptyNote, Meter, PALETTE, Reveal, SectionCard } from "../../../components/viz";
import { AdminHeader, Avatar, Kpi, StatusChip, PLAN_TONE } from "../../../components/admin/ui";
import { useAdminData } from "../../../lib/useAdminData";
import { PLAN_LABEL, formatRelative } from "../../../lib/adminFormat";

const usd = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
const MODULE_LABEL = {
  ideaValidation: "Idea validation",
  businessPlan: "Business plan",
  brand: "Brand",
  financials: "Financials",
  marketing: "Marketing",
  growthPlan: "Growth plan",
  launchPlan: "Launch plan",
};

function trendOf(current, previous) {
  if (!previous) return current ? { label: "New", positive: true } : undefined;
  const change = Math.round(((current - previous) / previous) * 100);
  return { label: `${change >= 0 ? "+" : ""}${change}%`, positive: change >= 0 };
}

export default function AdminDashboard() {
  const { data, loading, error, reload } = useAdminData("/admin/overview");

  if (!data) {
    return (
      <>
        <AdminHeader title="Dashboard" description="Platform health at a glance." />
        {error ? (
          <div className="rounded-3xl border border-rose-200 bg-white p-6 text-sm text-rose-700" role="alert">
            {error}
            <button type="button" onClick={reload} className="xb xb--outline xb--sm ml-3">Try again</button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy={loading}>
            {Array.from({ length: 8 }, (_, i) => <div key={i} className="h-36 animate-pulse rounded-3xl bg-white" />)}
          </div>
        )}
      </>
    );
  }

  const { users, revenue, startups, generation, signups, recentUsers } = data;
  const planData = [
    { name: "Free", value: revenue.planCounts.FREE },
    { name: "Starter", value: revenue.planCounts.PLUS },
    { name: "Pro", value: revenue.planCounts.PRO },
  ];
  const planTotal = planData.reduce((sum, item) => sum + item.value, 0);
  const maxFailed = Math.max(...generation.failedModules.map((item) => item.count), 1);
  const maxIndustry = Math.max(...startups.byIndustry.map((item) => item.count), 1);
  const alerts = [
    users.inactive + users.suspended > 0 && { text: `${users.inactive + users.suspended} deactivated account${users.inactive + users.suspended > 1 ? "s" : ""}`, href: "/admin/users?status=INACTIVE", tone: "slate" },
    users.awaitingPlan > 0 && { text: `${users.awaitingPlan} user${users.awaitingPlan > 1 ? "s" : ""} still choosing a plan`, href: "/admin/users", tone: "amber" },
    generation.last30.FAILED > 0 && { text: `${generation.last30.FAILED} failed generation${generation.last30.FAILED > 1 ? "s" : ""} in 30 days`, href: "/admin/generations?status=FAILED", tone: "red" },
  ].filter(Boolean);

  return (
    <>
      <Reveal>
        <AdminHeader title="Dashboard" description="Customers, revenue and AI activity across the platform." />
      </Reveal>

      {alerts.length > 0 && (
        <Reveal>
          <div className="flex flex-wrap gap-3">
            {alerts.map((alert) => (
              <Link
                key={alert.text}
                href={alert.href}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  alert.tone === "red" ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100" : alert.tone === "amber" ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100" : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <AlertTriangle size={15} aria-hidden /> {alert.text}
              </Link>
            ))}
          </div>
        </Reveal>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal index={1}><Kpi icon={Users} label="Total users" value={<CountUp value={users.total} />} trend={trendOf(users.new30, users.previous30)} hint={`${users.new30} joined in 30 days`} /></Reveal>
        <Reveal index={2}><Kpi icon={UserCheck} tone="teal" label="Active this week" value={<CountUp value={users.active7} />} hint={`${users.active} active accounts`} /></Reveal>
        <Reveal index={3}><Kpi icon={CreditCard} tone="violet" label="Paying customers" value={<CountUp value={revenue.paidSubscribers} />} hint={`${revenue.conversionRate}% of customers`} /></Reveal>
        <Reveal index={4}><Kpi icon={CircleDollarSign} tone="green" label="Monthly revenue" value={<CountUp value={revenue.mrr} format={usd} />} hint={`${usd(revenue.arr)} a year · estimate`} /></Reveal>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Reveal index={2} className="xl:col-span-2">
          <SectionCard title="New signups" subtitle="Last 30 days" icon={UserPlus} className="h-full">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={signups} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="signupFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--border-strong)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} tickFormatter={(day) => day.slice(5)} interval="preserveStartEnd" minTickGap={28} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={44} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} />
                  <Tooltip content={<ChartTooltip labelFormatter={(day) => new Date(day).toLocaleDateString("en-US", { month: "long", day: "numeric" })} valueFormatter={(value) => `${value} signup${value === 1 ? "" : "s"}`} />} />
                  <Area type="monotone" dataKey="count" name="Signups" stroke="var(--chart-1)" strokeWidth={3} fill="url(#signupFill)" activeDot={{ r: 6, strokeWidth: 3, stroke: "var(--surface-raised)" }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </Reveal>

        <Reveal index={3}>
          <SectionCard title="Plan mix" subtitle="Customers by plan" icon={CreditCard} className="h-full">
            <div className="relative mx-auto h-52 w-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={planData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} cornerRadius={6} stroke="none">
                    {planData.map((entry, index) => <Cell key={entry.name} fill={["var(--text-secondary)", PALETTE[0], PALETTE[1]][index]} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip valueFormatter={(value) => `${value} users`} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-gray-900">{planTotal}</span>
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">customers</span>
              </div>
            </div>
            <ul className="mt-4 space-y-2.5">
              {planData.map((entry, index) => (
                <li key={entry.name} className="flex items-center gap-3 text-sm">
                  <span className="size-3 rounded-full" style={{ background: ["var(--text-secondary)", PALETTE[0], PALETTE[1]][index] }} />
                  <span className="flex-1 text-gray-600">{entry.name}</span>
                  <span className="font-bold text-gray-900">{entry.value}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </Reveal>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Reveal index={3} className="xl:col-span-2">
          <SectionCard
            title="AI generation activity"
            subtitle={generation.successRate == null ? "Last 14 days" : `${generation.successRate}% success rate in the last 30 days`}
            icon={Sparkles}
            className="h-full"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={generation.daily} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--border-strong)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} tickFormatter={(day) => day.slice(5)} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={44} tick={{ fontSize: 12, fill: "var(--text-secondary)" }} />
                  <Tooltip cursor={{ fill: "var(--brand-muted)" }} content={<ChartTooltip valueFormatter={(value) => String(value)} />} />
                  <Bar dataKey="done" name="Completed" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="running" name="In progress" stackId="a" fill="var(--chart-2)" />
                  <Bar dataKey="failed" name="Failed" stackId="a" fill="var(--status-danger)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </Reveal>

        <Reveal index={4}>
          <SectionCard title="Most failing sections" subtitle="Last 30 days" icon={AlertTriangle} className="h-full">
            {generation.failedModules.length ? (
              <ul className="space-y-4">
                {generation.failedModules.map((item) => (
                  <li key={item.module}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium text-gray-700">{MODULE_LABEL[item.module] || item.module}</span>
                      <span className="font-bold text-gray-900">{item.count}</span>
                    </div>
                    <Meter value={item.count} max={maxFailed} color="linear-gradient(90deg,var(--status-warning),var(--status-danger))" label={item.module} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyNote>No failed sections in the last 30 days.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Reveal index={4} className="xl:col-span-2">
          <SectionCard
            title="Recent signups"
            subtitle="Newest accounts"
            icon={Users}
            className="h-full"
            action={<Link href="/admin/users" className="text-sm font-bold text-indigo-600 hover:text-indigo-700">View all</Link>}
          >
            <ul className="divide-y divide-gray-100">
              {recentUsers.map((user) => (
                <li key={user.id} className="flex items-center gap-3 py-3">
                  <Avatar name={user.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-gray-900">{user.name}</p>
                    <p className="truncate text-sm text-gray-500">{user.email}</p>
                  </div>
                  <StatusChip value={user.plan} tones={PLAN_TONE} label={PLAN_LABEL[user.plan]} />
                  <span className="hidden w-28 text-right text-sm text-gray-500 sm:block">{formatRelative(user.createdAt)}</span>
                </li>
              ))}
              {!recentUsers.length && <li className="py-6 text-center text-sm text-gray-500">No users yet.</li>}
            </ul>
          </SectionCard>
        </Reveal>

        <Reveal index={5}>
          <SectionCard title="Startups by industry" subtitle={`${startups.total} startups · ${startups.new7} new this week`} icon={Rocket} className="h-full">
            {startups.byIndustry.length ? (
              <ul className="space-y-4">
                {startups.byIndustry.map((item, index) => (
                  <li key={item.industry}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium capitalize text-gray-700">{String(item.industry).replace(/-/g, " ")}</span>
                      <span className="font-bold text-gray-900">{item.count}</span>
                    </div>
                    <Meter value={item.count} max={maxIndustry} color={PALETTE[index % PALETTE.length]} label={item.industry} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyNote>No startups created yet.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>
      </div>
    </>
  );
}
