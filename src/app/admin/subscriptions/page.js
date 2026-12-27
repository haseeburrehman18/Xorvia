"use client";
import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CalendarClock, CircleDollarSign, CreditCard, ExternalLink, Percent, TrendingDown, TriangleAlert } from "lucide-react";
import { AdminHeader, Avatar, DataTable, Kpi, Pagination, PLAN_TONE, SearchBox, SelectFilter, StatusChip, SUB_TONE } from "../../../components/admin/ui";
import { ChartTooltip, CountUp, Meter, PALETTE, Reveal, SectionCard } from "../../../components/viz";
import { PLAN_LABEL, formatDate, formatRelative } from "../../../lib/adminFormat";
import { useAdminData, useDebounced } from "../../../lib/useAdminData";

const LIMIT = 12;
const usd = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);

const PLAN_OPTIONS = [
  { value: "", label: "All plans" },
  { value: "PLUS", label: "Starter" },
  { value: "PRO", label: "Pro" },
];
const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "trialing", label: "Trialing" },
  { value: "past_due", label: "Past due" },
  { value: "canceled", label: "Canceled" },
  { value: "unpaid", label: "Unpaid" },
];

export default function SubscriptionsPage() {
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const { data, loading, error } = useAdminData("/admin/subscriptions", { page, limit: LIMIT, search: debounced, plan, subscriptionStatus });
  const summary = data?.summary;

  const reset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const mix = summary
    ? [
        { name: "Starter", value: summary.plus, price: summary.prices.PLUS },
        { name: "Pro", value: summary.pro, price: summary.prices.PRO },
      ]
    : [];
  const maxStatus = Math.max(...(summary?.statusBreakdown || []).map((row) => row.count), 1);

  const columns = [
    {
      key: "user",
      header: "Customer",
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900">{row.name}</p>
            <p className="truncate text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: "plan", header: "Plan", render: (row) => <StatusChip value={row.plan} tones={PLAN_TONE} label={PLAN_LABEL[row.plan]} /> },
    {
      key: "state",
      header: "Subscription",
      render: (row) => <StatusChip value={row.stripeSubscriptionStatus || "none"} tones={SUB_TONE} label={row.stripeSubscriptionStatus ? undefined : "No Stripe record"} />,
    },
    { key: "value", header: "Monthly value", render: (row) => <span className="font-bold text-gray-900">{usd(row.monthlyValue)}</span> },
    {
      key: "renews",
      header: "Renews",
      render: (row) => (row.subscriptionCurrentPeriodEnd ? <span className="whitespace-nowrap text-gray-600">{formatDate(row.subscriptionCurrentPeriodEnd)}</span> : <span className="text-gray-400">—</span>),
    },
    { key: "updated", header: "Last change", render: (row) => <span className="whitespace-nowrap text-gray-500">{formatRelative(row.updatedAt)}</span> },
    {
      key: "stripe",
      header: <span className="sr-only">Stripe</span>,
      className: "text-right",
      render: (row) =>
        row.stripeCustomerId ? (
          <a
            href={`https://dashboard.stripe.com/customers/${encodeURIComponent(row.stripeCustomerId)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            Stripe <ExternalLink size={13} aria-hidden />
          </a>
        ) : null,
    },
  ];

  return (
    <>
      <Reveal>
        <AdminHeader title="Subscriptions" description="Who is paying, for which plan, and what it adds up to. Revenue is estimated from list prices." />
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal index={1}><Kpi icon={CircleDollarSign} tone="green" label="Monthly recurring revenue" value={summary ? <CountUp value={summary.mrr} format={usd} /> : "—"} hint={summary ? `${usd(summary.arr)} annualised` : undefined} /></Reveal>
        <Reveal index={2}><Kpi icon={CreditCard} tone="violet" label="Paying customers" value={summary ? <CountUp value={summary.paid} /> : "—"} hint={summary ? `${summary.plus} Starter · ${summary.pro} Pro` : undefined} /></Reveal>
        <Reveal index={3}><Kpi icon={TriangleAlert} tone="amber" label="Past due" value={summary ? <CountUp value={summary.pastDue} /> : "—"} hint="Payment needs attention" /></Reveal>
        <Reveal index={4}><Kpi icon={CalendarClock} tone="teal" label="Renewing in 7 days" value={summary ? <CountUp value={summary.renewingSoon} /> : "—"} hint={summary ? `${summary.churned} canceled so far` : undefined} /></Reveal>
      </div>

      {summary && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal index={2}>
            <SectionCard title="Revenue by plan" subtitle="Monthly list-price value" icon={Percent} className="h-full">
              {summary.paid ? (
                <div className="grid items-center gap-6 sm:grid-cols-[11rem_1fr]">
                  <div className="relative mx-auto h-44 w-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={mix.map((item) => ({ ...item, amount: item.value * item.price }))} dataKey="amount" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3} cornerRadius={6} stroke="none">
                          {mix.map((item, index) => <Cell key={item.name} fill={PALETTE[index]} />)}
                        </Pie>
                        <Tooltip content={<ChartTooltip valueFormatter={(value) => `${usd(value)} / month`} />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="space-y-3">
                    {mix.map((item, index) => (
                      <li key={item.name} className="flex items-center gap-3 text-sm">
                        <span className="size-3 rounded-full" style={{ background: PALETTE[index] }} />
                        <span className="flex-1 text-gray-600">{item.name} · {item.value} × {usd(item.price)}</span>
                        <span className="font-bold text-gray-900">{usd(item.value * item.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">No paying customers yet.</p>
              )}
            </SectionCard>
          </Reveal>
          <Reveal index={3}>
            <SectionCard title="Subscription health" subtitle="By Stripe status" icon={TrendingDown} className="h-full">
              {summary.statusBreakdown.length ? (
                <ul className="space-y-4">
                  {summary.statusBreakdown.map((row) => (
                    <li key={row.status}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <StatusChip value={row.status} tones={SUB_TONE} label={row.status === "none" ? "No Stripe record" : undefined} />
                        <span className="font-bold text-gray-900">{row.count}</span>
                      </div>
                      <Meter value={row.count} max={maxStatus} height="h-1.5" label={row.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">No subscriptions to report.</p>
              )}
            </SectionCard>
          </Reveal>
        </div>
      )}

      <Reveal index={3}>
        <div className="flex flex-wrap items-center gap-3">
          <SearchBox value={search} onChange={reset(setSearch)} placeholder="Search customers" />
          <SelectFilter label="Plan" value={plan} onChange={reset(setPlan)} options={PLAN_OPTIONS} />
          <SelectFilter label="Subscription status" value={subscriptionStatus} onChange={reset(setSubscriptionStatus)} options={STATUS_OPTIONS} />
        </div>
      </Reveal>
      <Reveal index={4}>
        <DataTable
          columns={columns}
          rows={data?.items}
          loading={loading}
          error={error}
          empty="No subscriptions match these filters."
          footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} limit={data.limit} onPage={setPage} />}
        />
      </Reveal>
    </>
  );
}
