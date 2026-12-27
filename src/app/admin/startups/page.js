"use client";
import { useState } from "react";
import { Rocket } from "lucide-react";
import { AdminHeader, Avatar, DataTable, Pagination, PLAN_TONE, SearchBox, StatusChip } from "../../../components/admin/ui";
import { Chip, Meter, Reveal } from "../../../components/viz";
import { PLAN_LABEL, formatDate } from "../../../lib/adminFormat";
import { useAdminData, useDebounced } from "../../../lib/useAdminData";

const LIMIT = 15;

export default function StartupsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const { data, loading, error } = useAdminData("/admin/startups", { page, limit: LIMIT, search: debounced });

  const columns = [
    {
      key: "name",
      header: "Startup",
      render: (row) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-sm font-bold text-white">
            {row.name?.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900">{row.name}</p>
            <p className="truncate text-xs text-gray-500">Budget {row.budgetRange}</p>
          </div>
        </div>
      ),
    },
    { key: "industry", header: "Industry", render: (row) => <Chip tone="indigo" className="capitalize">{String(row.industry).replace(/-/g, " ")}</Chip> },
    {
      key: "owner",
      header: "Owner",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.ownerName} size={30} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-800">{row.ownerName}</p>
            <p className="truncate text-xs text-gray-500">{row.ownerEmail}</p>
          </div>
        </div>
      ),
    },
    { key: "plan", header: "Plan", render: (row) => (row.ownerPlan ? <StatusChip value={row.ownerPlan} tones={PLAN_TONE} label={PLAN_LABEL[row.ownerPlan]} /> : null) },
    {
      key: "progress",
      header: "Plan completion",
      render: (row) => (
        <div className="flex min-w-36 items-center gap-3">
          <div className="flex-1"><Meter value={row.progress} height="h-2" label={`${row.name} completion`} /></div>
          <span className="w-9 text-right text-xs font-bold text-gray-700">{row.progress}%</span>
        </div>
      ),
    },
    { key: "created", header: "Created", render: (row) => <span className="whitespace-nowrap text-gray-500">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <>
      <Reveal>
        <AdminHeader
          title="Startups"
          description="Every startup created on the platform and how far its plan has progressed."
          actions={data && <Chip tone="indigo"><Rocket size={13} aria-hidden /> {data.total.toLocaleString()} total</Chip>}
        />
      </Reveal>
      <Reveal index={1}>
        <SearchBox value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search startup or owner" />
      </Reveal>
      <Reveal index={2}>
        <DataTable
          columns={columns}
          rows={data?.items}
          loading={loading}
          error={error}
          empty="No startups found."
          footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} limit={data.limit} onPage={setPage} />}
        />
      </Reveal>
    </>
  );
}
