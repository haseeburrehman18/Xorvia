"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShieldAlert, Timer, TriangleAlert } from "lucide-react";
import { AdminHeader, DataTable, JOB_TONE, Kpi, Pagination, SearchBox, SelectFilter, StatusChip } from "../../../components/admin/ui";
import { Chip, CountUp, Reveal } from "../../../components/viz";
import { formatDuration, formatRelative } from "../../../lib/adminFormat";
import { useAdminData, useDebounced } from "../../../lib/useAdminData";

const LIMIT = 15;
const STATUS_OPTIONS = [
  { value: "", label: "All runs" },
  { value: "DONE", label: "Completed" },
  { value: "FAILED", label: "Failed" },
  { value: "RUNNING", label: "Running" },
  { value: "PENDING", label: "Pending" },
];
const MODULE_LABEL = {
  ideaValidation: "Validation",
  businessPlan: "Business plan",
  brand: "Brand",
  financials: "Financials",
  marketing: "Marketing",
  growthPlan: "Growth",
  launchPlan: "Launch",
};

function GenerationsPage() {
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(params.get("status") || "");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const { data, loading, error } = useAdminData("/admin/generations", { page, limit: LIMIT, search: debounced, status });
  const summary = data?.summary;

  const columns = [
    {
      key: "startup",
      header: "Startup",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-900">{row.startupName || "Deleted startup"}</p>
          <p className="truncate text-xs text-gray-500">{row.ownerEmail || "—"}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Result",
      render: (row) => {
        const partial = row.status === "DONE" && row.failedModules.length > 0;
        return partial ? <Chip tone="amber">Needs retry</Chip> : <StatusChip value={row.status} tones={JOB_TONE} label={row.status === "DONE" ? "Completed" : undefined} />;
      },
    },
    {
      key: "modules",
      header: "Sections",
      render: (row) => (
        <div className="flex max-w-80 flex-wrap gap-1">
          {row.completedModules.map((module) => <Chip key={module} tone="green">{MODULE_LABEL[module] || module}</Chip>)}
          {row.failedModules.map((module) => <Chip key={module} tone="red" className="font-bold">{MODULE_LABEL[module] || module}</Chip>)}
          {!row.completedModules.length && !row.failedModules.length && <span className="text-xs text-gray-400">None yet</span>}
        </div>
      ),
    },
    { key: "duration", header: "Duration", render: (row) => <span className="whitespace-nowrap text-gray-600">{["DONE", "FAILED"].includes(row.status) ? formatDuration(row.durationSeconds) : "—"}</span> },
    { key: "started", header: "Started", render: (row) => <span className="whitespace-nowrap text-gray-500">{formatRelative(row.createdAt)}</span> },
  ];

  return (
    <>
      <Reveal>
        <AdminHeader title="AI generations" description="Every plan-building run, with the sections that completed or needed a retry. Last 30 days in the totals." />
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal index={1}><Kpi icon={CheckCircle2} tone="green" label="Completed cleanly" value={summary ? <CountUp value={summary.clean} /> : "—"} hint={summary ? `${summary.total} runs in total` : undefined} /></Reveal>
        <Reveal index={2}><Kpi icon={TriangleAlert} tone="amber" label="Needed a retry" value={summary ? <CountUp value={summary.partial} /> : "—"} hint="Finished with a failed section" /></Reveal>
        <Reveal index={3}><Kpi icon={ShieldAlert} tone="red" label="Failed" value={summary ? <CountUp value={summary.failed} /> : "—"} hint={summary ? `${summary.running} running now` : undefined} /></Reveal>
        <Reveal index={4}><Kpi icon={Timer} tone="teal" label="Average duration" value={summary ? formatDuration(summary.avgSeconds) : "—"} hint="For completed runs" /></Reveal>
      </div>

      <Reveal index={2}>
        <div className="flex flex-wrap items-center gap-3">
          <SearchBox value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search startup or owner" />
          <SelectFilter label="Result" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={STATUS_OPTIONS} />
          {loading && <Loader2 size={18} className="animate-spin text-indigo-500" aria-label="Loading" />}
        </div>
      </Reveal>
      <Reveal index={3}>
        <DataTable
          columns={columns}
          rows={data?.items}
          loading={loading}
          error={error}
          empty="No generation runs match these filters."
          footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} limit={data.limit} onPage={setPage} />}
        />
      </Reveal>
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <GenerationsPage />
    </Suspense>
  );
}
