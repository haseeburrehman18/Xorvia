"use client";
import { Dialog } from "radix-ui";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Chip } from "../viz";

export const STATUS_TONE = { ACTIVE: "green", INACTIVE: "slate", SUSPENDED: "red" };
export const SUB_TONE = { active: "green", trialing: "indigo", past_due: "amber", canceled: "slate", unpaid: "red", incomplete: "amber", none: "slate" };
export const JOB_TONE = { DONE: "green", FAILED: "red", RUNNING: "indigo", PENDING: "amber" };
export const PLAN_TONE = { FREE: "slate", PLUS: "indigo", STARTER: "indigo", PRO: "violet" };

export function StatusChip({ value, tones = STATUS_TONE, label }) {
  return <Chip tone={tones[value] || "slate"}>{label ?? String(value ?? "—").replace(/_/g, " ").toLowerCase().replace(/^./, (c) => c.toUpperCase())}</Chip>;
}

/** Page title row used at the top of every admin page. */
export function AdminHeader({ title, description, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

/** Small metric card. `tone` picks the accent colour of the icon tile. */
const ACCENTS = {
  indigo: "from-[#4a6cf7] to-[#7b8ffb]",
  violet: "from-[#9d6cff] to-[#c4a8ff]",
  green: "from-emerald-500 to-teal-400",
  amber: "from-amber-500 to-orange-400",
  red: "from-rose-500 to-pink-400",
  teal: "from-[#0db7be] to-[#4a6cf7]",
};
export function Kpi({ icon: Icon, label, value, hint, tone = "indigo", trend }) {
  return (
    <article className="flex flex-col rounded-3xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-gray-500">{label}</p>
        {Icon && (
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white shadow-md ${ACCENTS[tone]}`}>
            <Icon size={18} aria-hidden />
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">{value}</p>
      <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
        {trend && <span className={`font-bold ${trend.positive ? "text-emerald-600" : "text-rose-600"}`}>{trend.label}</span>}
        {hint && <span>{hint}</span>}
      </div>
    </article>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search" }) {
  return (
    <label className="relative block min-w-56 flex-1 sm:max-w-xs">
      <span className="sr-only">{placeholder}</span>
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
      />
    </label>
  );
}

export function SelectFilter({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 outline-none transition-colors focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Responsive table card. `columns` are { key, header, render(row), className }.
 * Shows skeleton rows while the first page loads and a message when empty.
 */
export function DataTable({ columns, rows, loading, error, empty = "Nothing to show yet.", rowKey = (row) => row.id, footer }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm" style={{ tableLayout: "auto" }}>
          <thead className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={`whitespace-nowrap px-5 py-3.5 ${column.className || ""}`}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={`divide-y divide-gray-100 transition-opacity ${loading && rows?.length ? "opacity-50" : ""}`}>
            {!rows?.length && loading &&
              Array.from({ length: 6 }, (_, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <td key={column.key} className="px-5 py-4">
                      <div className="h-4 animate-pulse rounded-full bg-gray-100" style={{ width: `${55 + ((index * 17 + column.key.length * 7) % 40)}%` }} />
                    </td>
                  ))}
                </tr>
              ))}
            {rows?.map((row) => (
              <tr key={rowKey(row)} className="transition-colors hover:bg-indigo-50/40">
                {columns.map((column) => (
                  <td key={column.key} className={`px-5 py-3.5 align-middle ${column.className || ""}`}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <p className="border-t border-gray-100 bg-rose-50 px-5 py-3 text-sm text-rose-700" role="alert">{error}</p>}
      {!loading && !error && rows && rows.length === 0 && <p className="px-5 py-12 text-center text-sm text-gray-500">{empty}</p>}
      {footer}
    </div>
  );
}

export function Pagination({ page, pages, total, limit, onPage }) {
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-3.5 text-sm text-gray-500">
      <p>
        Showing <strong className="text-gray-800">{from}–{to}</strong> of <strong className="text-gray-800">{total.toLocaleString()}</strong>
      </p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onPage(page - 1)} disabled={page <= 1} className="xb xb--outline xb--sm" aria-label="Previous page">
          <ChevronLeft size={15} aria-hidden /> Prev
        </button>
        <span className="min-w-16 text-center font-semibold text-gray-700">{page} / {pages}</span>
        <button type="button" onClick={() => onPage(page + 1)} disabled={page >= pages} className="xb xb--outline xb--sm" aria-label="Next page">
          Next <ChevronRight size={15} aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Accessible modal built on Radix Dialog (focus trap, Escape to close). */
export function Modal({ open, onClose, title, description, children, footer, wide = false }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-slate-950/55 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-[100] max-h-[88vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 ${wide ? "max-w-2xl" : "max-w-md"}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-bold text-gray-900">{title}</Dialog.Title>
              {description && <Dialog.Description className="mt-1 text-sm text-gray-500">{description}</Dialog.Description>}
            </div>
            <Dialog.Close className="rounded-lg p-1.5 text-gray-400 outline-none transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-indigo-400" aria-label="Close">
              <X size={18} />
            </Dialog.Close>
          </div>
          <div className="mt-5">{children}</div>
          {footer && <div className="mt-6 flex flex-wrap justify-end gap-2.5">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Avatar({ name, src, size = 36 }) {
  const initials = (name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-xs font-bold text-white"
      style={{ width: size, height: size }}
    >
      {src ? (
        // Profile images are remote URLs of unknown size, so a plain img keeps this simple.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        initials
      )}
    </span>
  );
}
