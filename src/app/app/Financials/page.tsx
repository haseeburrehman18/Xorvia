"use client";

import * as React from "react";
import Link from "next/link";
import { api } from "../../../lib/api";
import { apiMessage, formatCurrency, formatFinancialValue } from "../../../lib/format";
import { useStartup } from "../../../components/StartupProvider";
import { toast } from "sonner";
import { useCurrency } from "../../../lib/useCurrency";
import PageLoader from "../../../components/PageLoader";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type FinancialPlan = {
  initialInvestment: number;
  breakEvenMonths: number;
  year1Revenue: number;
  year3Revenue: number;
  revenueStreams: { name: string; percent: number; amount: number; note: string }[];
  pricingGroups: { label: string; items: { name: string; value: string }[] }[];
  projection: { month: number; value: number }[];
  fixedCosts: { category: string; amount: number }[];
  variableCosts: { category: string; amount: number }[];
  breakEvenOrders: number;
  fundingItems: { category: string; amount: number }[];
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

function FinancialsPage() {
  const currency = useCurrency();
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
      const response = await api.post(
        `/startups/${startup.id}/financials/generate`,
        {},
      );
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

  if (startupLoading) {
    return <PageLoader label="Loading your startup..." />;
  }

  if (!startup) {
    return (
      <section className="m-5 rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Create a startup to build financials</h1>
        <p className="mt-2 text-sm text-gray-500">Your financial plan will be available as soon as you create a startup.</p>
        <Link href="/main" className="mt-5 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Create your startup</Link>
      </section>
    );
  }

  if (loading) {
    return <PageLoader label="Loading financial plan..." />;
  }

  if (error && !plan) {
    return (
      <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        <p>{error}</p>
        <button className="mt-3 font-semibold underline" onClick={retryLoad}>Try again</button>
      </div>
    );
  }

  if (!plan) {
    return (
      <section className="m-5 rounded-2xl border bg-white p-8 text-center">
        <h1 className="text-xl font-bold">Your financial plan is not ready yet</h1>
        <p className="mt-2 text-sm text-gray-500">
          Generate projections, pricing, costs, and funding requirements for {startup.name}.
        </p>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button
          type="button"
          onClick={generatePlan}
          disabled={generating}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white disabled:opacity-60"
        >
          {generating ? "Generating..." : "Generate financial plan"}
        </button>
      </section>
    );
  }

  const projection = Array.isArray(plan.projection) ? plan.projection : [];
  const revenueStreams = Array.isArray(plan.revenueStreams) ? plan.revenueStreams : [];
  const fixedCosts = Array.isArray(plan.fixedCosts) ? plan.fixedCosts : [];
  const variableCosts = Array.isArray(plan.variableCosts) ? plan.variableCosts : [];
  const fundingItems = Array.isArray(plan.fundingItems) ? plan.fundingItems : [];
  const pricingGroups = Array.isArray(plan.pricingGroups) ? plan.pricingGroups : [];
  const summaryMetrics: { label: string; value: string | number }[] = [
    { label: "Initial Investment", value: plan.initialInvestment },
    { label: "Break-Even Point", value: `${plan.breakEvenMonths} months` },
    { label: "Year 1 Revenue", value: plan.year1Revenue },
    { label: "Year 3 Revenue", value: plan.year3Revenue },
  ];
  const costSections: {
    title: string;
    items: { category: string; amount: number }[];
  }[] = [
    { title: "Monthly Fixed Costs", items: fixedCosts },
    { title: "Variable Costs", items: variableCosts },
    { title: "Funding Requirements", items: fundingItems },
  ];

  return (
    <div className="min-h-screen space-y-5 p-5" data-currency={currency}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Financial Plan</h1>
          <p className="text-sm text-gray-500">{startup.name}</p>
        </div>
        <button
          type="button"
          onClick={generatePlan}
          disabled={generating}
          className="rounded-xl border px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {generating ? "Refreshing..." : "Regenerate plan"}
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryMetrics.map(({ label, value }) => (
          <article key={label} className="rounded-2xl border bg-white p-5">
            <p className="text-sm font-medium text-gray-500">{label}</p>
            <p className="mt-2 text-xl font-bold">
              {typeof value === "number" ? formatCurrency(value, "PKR", currency) : value}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-bold">Revenue Streams</h2>
        {revenueStreams.length ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {revenueStreams.map((item, index) => (
              <article key={`${item.name}-${index}`} className="rounded-xl border p-4">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="mt-2 text-2xl font-bold text-indigo-700">{item.percent}%</p>
                <p className="font-semibold">{formatCurrency(item.amount, "PKR", currency)}</p>
                <p className="mt-1 text-sm text-gray-500">{item.note}</p>
              </article>
            ))}
          </div>
        ) : <p className="mt-3 text-sm text-gray-500">No revenue streams provided.</p>}
      </section>

      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-bold">36-Month Revenue Projection</h2>
        {projection.length ? (
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={projection}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tickFormatter={(month) => `Month ${month}`} />
                <YAxis tickFormatter={(value) => formatCurrency(value, "PKR", currency)} width={100} />
                <Tooltip
                  labelFormatter={(month) => `Month ${month}`}
                  formatter={(value) => formatCurrency(Number(value), "PKR", currency)}
                />
                <Line type="monotone" dataKey="value" name="Revenue" stroke="#4a6cf7" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="mt-3 text-sm text-gray-500">No revenue projection provided.</p>}
      </section>

      {pricingGroups.length > 0 && (
        <section className="rounded-2xl border bg-white p-5">
          <h2 className="font-bold">Pricing Strategy</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {pricingGroups.map((group, index) => (
              <article key={`${group.label}-${index}`} className="rounded-xl bg-gray-50 p-4">
                <h3 className="mb-3 font-semibold">{group.label}</h3>
                <div className="space-y-3">
                  {group.items.map((item, itemIndex) => (
                    <div key={`${item.name}-${itemIndex}`} className="flex justify-between gap-3 text-sm">
                      <span className="text-gray-500">{item.name}</span>
                      <span className="text-right font-semibold">{formatFinancialValue(item.value, currency)}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
          {costSections.map(({ title, items }) => (
            <article key={title} className="rounded-2xl border bg-white p-5">
            <h2 className="font-bold">{title}</h2>
            {items.length ? (
              <div className="mt-3 space-y-3">
                {items.map((item, index) => (
                  <div key={`${item.category}-${index}`} className="flex justify-between gap-3 text-sm">
                    <span className="text-gray-500">{item.category}</span>
                    <span className="font-semibold">{formatCurrency(item.amount, "PKR", currency)}</span>
                  </div>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-gray-500">No amounts provided.</p>}
          </article>
        ))}
        <article className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="font-bold">Break-Even</h2>
          <p className="mt-3 text-sm text-gray-600">Orders needed to cover costs</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {Number(plan.breakEvenOrders).toLocaleString()} orders
          </p>
        </article>
      </section>
    </div>
  );
}

export default FinancialsPage;
