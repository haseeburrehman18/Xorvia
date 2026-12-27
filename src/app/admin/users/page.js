"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  BadgeCheck,
  CircleSlash,
  Eye,
  MoreHorizontal,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";
import {
  AdminHeader,
  Avatar,
  DataTable,
  Modal,
  PLAN_TONE,
  Pagination,
  SearchBox,
  SelectFilter,
  StatusChip,
} from "../../../components/admin/ui";
import { useAdmin } from "../../../components/admin/AdminShell";
import { Reveal } from "../../../components/viz";
import { api } from "../../../lib/api";
import { apiMessage } from "../../../lib/format";
import { PLAN_LABEL, formatDate, formatDateTime, formatRelative } from "../../../lib/adminFormat";
import { useAdminData, useDebounced } from "../../../lib/useAdminData";

const LIMIT = 15;

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
];
const PLAN_OPTIONS = [
  { value: "", label: "All plans" },
  { value: "FREE", label: "Free" },
  { value: "PLUS", label: "Starter" },
  { value: "PRO", label: "Pro" },
];
const ROLE_OPTIONS = [
  { value: "", label: "All roles" },
  { value: "USER", label: "Users" },
  { value: "ADMIN", label: "Admins" },
];
const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "lastLoginAt:desc", label: "Recently active" },
  { value: "name:asc", label: "Name A–Z" },
];

/** What each confirmable action says to the admin and sends to the API. */
function describeAction(action) {
  const name = action.user.name;
  switch (action.type) {
    case "INACTIVE":
      return { title: "Deactivate this user?", body: `${name} will be signed out immediately and will not be able to log in until you reactivate the account. Their data is kept.`, confirm: "Deactivate", danger: true };
    case "SUSPENDED":
      return { title: "Suspend this user?", body: `${name} will be signed out and blocked from logging in. Use this for policy or billing problems.`, confirm: "Suspend", danger: true };
    case "ACTIVE":
      return { title: "Reactivate this user?", body: `${name} will be able to log in again.`, confirm: "Reactivate", danger: false };
    case "MAKE_ADMIN":
      return { title: "Make this user an administrator?", body: `${name} will get full access to this admin panel, including user management.`, confirm: "Make administrator", danger: false };
    case "REMOVE_ADMIN":
      return { title: "Remove administrator access?", body: `${name} will lose access to the admin panel but keep their account.`, confirm: "Remove access", danger: true };
    default:
      return { title: "Delete this user permanently?", body: `This permanently deletes ${name}'s account along with their startups and generated plans. It cannot be undone.`, confirm: "Delete user", danger: true };
  }
}

function UserDetails({ id }) {
  const { data, error } = useAdminData(`/admin/users/${id}`);
  if (error) return <p className="text-sm text-rose-600">{error}</p>;
  if (!data) return <div className="h-40 animate-pulse rounded-2xl bg-gray-100" />;
  const rows = [
    ["Email", data.email],
    ["Plan", PLAN_LABEL[data.plan] || data.plan],
    ["Subscription", data.stripeSubscriptionStatus ? data.stripeSubscriptionStatus.replace(/_/g, " ") : "None"],
    ["Renews", data.subscriptionCurrentPeriodEnd ? formatDate(data.subscriptionCurrentPeriodEnd) : "—"],
    ["Sign-in method", data.authProvider === "google" ? "Google" : "Email and password"],
    ["Email verified", data.emailVerified ? "Yes" : "No"],
    ["Plan chosen", data.planChosen ? "Yes" : "Not yet"],
    ["Joined", formatDateTime(data.createdAt)],
    ["Last sign-in", data.lastLoginAt ? formatDateTime(data.lastLoginAt) : "Never"],
  ];
  return (
    <div>
      <div className="flex items-center gap-4">
        <Avatar name={data.name} src={data.profileImage} size={56} />
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-gray-900">{data.name}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <StatusChip value={data.status} />
            <StatusChip value={data.role} tones={{ ADMIN: "violet", USER: "slate" }} />
          </div>
        </div>
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col border-b border-gray-100 pb-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</dt>
            <dd className="mt-0.5 break-all font-medium text-gray-800">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mb-2 mt-6 text-sm font-bold text-gray-900">Startups ({data.startups.length})</h3>
      {data.startups.length ? (
        <ul className="space-y-2">
          {data.startups.map((startup) => (
            <li key={startup.id} className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 px-4 py-2.5 text-sm">
              <span className="truncate font-semibold text-gray-800">{startup.name}</span>
              <span className="shrink-0 text-gray-500">{String(startup.industry).replace(/-/g, " ")} · {formatDate(startup.createdAt)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-500">No startups yet.</p>
      )}
    </div>
  );
}

function UsersPage() {
  const params = useSearchParams();
  const { user: me } = useAdmin();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(params.get("status") || "");
  const [plan, setPlan] = useState("");
  const [role, setRole] = useState("");
  const [sort, setSort] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [action, setAction] = useState(null);
  const [details, setDetails] = useState(null);
  const [busy, setBusy] = useState(false);
  const debounced = useDebounced(search);

  const { data, loading, error, reload } = useAdminData("/admin/users", { page, limit: LIMIT, search: debounced, status, plan, role, sort });
  const rows = data?.items;

  function filter(setter) {
    return (value) => {
      setter(value);
      setPage(1);
    };
  }

  async function confirmAction() {
    if (!action) return;
    setBusy(true);
    try {
      const { user, type } = action;
      if (type === "DELETE") await api.delete(`/admin/users/${user.id}`);
      else if (type === "MAKE_ADMIN") await api.patch(`/admin/users/${user.id}/role`, { role: "ADMIN" });
      else if (type === "REMOVE_ADMIN") await api.patch(`/admin/users/${user.id}/role`, { role: "USER" });
      else await api.patch(`/admin/users/${user.id}/status`, { status: type });
      toast.success("Done");
      setAction(null);
      reload();
    } catch (requestError) {
      toast.error(apiMessage(requestError, "Could not complete that action"));
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    {
      key: "user",
      header: "User",
      render: (user) => (
        <div className="flex items-center gap-3">
          <Avatar name={user.name} src={user.profileImage} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate font-semibold text-gray-900">
              {user.name}
              {user.role === "ADMIN" && <ShieldCheck size={14} className="shrink-0 text-violet-600" aria-label="Administrator" />}
            </p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
      ),
    },
    { key: "plan", header: "Plan", render: (user) => <StatusChip value={user.plan} tones={PLAN_TONE} label={PLAN_LABEL[user.plan]} /> },
    { key: "status", header: "Status", render: (user) => <StatusChip value={user.status} /> },
    {
      key: "verified",
      header: "Email",
      render: (user) =>
        user.emailVerified ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"><BadgeCheck size={15} aria-hidden /> Verified</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600"><CircleSlash size={15} aria-hidden /> Pending</span>
        ),
    },
    { key: "startups", header: "Startups", className: "text-center", render: (user) => <span className="font-semibold text-gray-700">{user.startupCount}</span> },
    { key: "active", header: "Last active", render: (user) => <span className="whitespace-nowrap text-gray-500">{formatRelative(user.lastLoginAt)}</span> },
    { key: "joined", header: "Joined", render: (user) => <span className="whitespace-nowrap text-gray-500">{formatDate(user.createdAt)}</span> },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      render: (user) => {
        const self = user.id === me.id;
        const items = [
          { label: "View details", icon: Eye, onSelect: () => setDetails(user) },
          ...(user.status === "ACTIVE"
            ? [
                { label: "Deactivate", icon: UserX, onSelect: () => setAction({ type: "INACTIVE", user }), disabled: self },
                { label: "Suspend", icon: CircleSlash, onSelect: () => setAction({ type: "SUSPENDED", user }), disabled: self },
              ]
            : [{ label: "Reactivate", icon: UserCheck, onSelect: () => setAction({ type: "ACTIVE", user }) }]),
          user.role === "ADMIN"
            ? { label: "Remove admin access", icon: ShieldOff, onSelect: () => setAction({ type: "REMOVE_ADMIN", user }), disabled: self }
            : { label: "Make administrator", icon: ShieldCheck, onSelect: () => setAction({ type: "MAKE_ADMIN", user }) },
        ];
        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex size-9 items-center justify-center rounded-lg text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-indigo-400"
              aria-label={`Actions for ${user.name}`}
            >
              <MoreHorizontal size={18} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-2xl border-gray-200 bg-white p-1.5 shadow-xl">
              {items.map(({ label, icon: Icon, onSelect, disabled }) => (
                <DropdownMenuItem key={label} disabled={disabled} onSelect={onSelect} className="cursor-pointer gap-2.5 rounded-lg px-3 py-2">
                  <Icon size={15} aria-hidden /> {label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={self || user.role === "ADMIN"}
                onSelect={() => setAction({ type: "DELETE", user })}
                className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-rose-600 focus:bg-rose-50 focus:text-rose-700"
              >
                <Trash2 size={15} aria-hidden /> Delete user
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const info = action ? describeAction(action) : null;

  return (
    <>
      <Reveal>
        <AdminHeader title="Users" description="Search customers, control who can sign in, and manage administrator access." />
      </Reveal>

      <Reveal index={1}>
        <div className="flex flex-wrap items-center gap-3">
          <SearchBox value={search} onChange={filter(setSearch)} placeholder="Search by name or email" />
          <SelectFilter label="Status" value={status} onChange={filter(setStatus)} options={STATUS_OPTIONS} />
          <SelectFilter label="Plan" value={plan} onChange={filter(setPlan)} options={PLAN_OPTIONS} />
          <SelectFilter label="Role" value={role} onChange={filter(setRole)} options={ROLE_OPTIONS} />
          <SelectFilter label="Sort" value={sort} onChange={filter(setSort)} options={SORT_OPTIONS} />
        </div>
      </Reveal>

      <Reveal index={2}>
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          error={error}
          empty="No users match these filters."
          footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} limit={data.limit} onPage={setPage} />}
        />
      </Reveal>

      <Modal
        open={Boolean(action)}
        onClose={() => !busy && setAction(null)}
        title={info?.title}
        description={action?.user.email}
        footer={
          <>
            <button type="button" className="xb xb--outline xb--sm" onClick={() => setAction(null)} disabled={busy}>Cancel</button>
            <button type="button" className={`xb xb--sm ${info?.danger ? "xb--danger" : "xb--primary"}`} onClick={confirmAction} disabled={busy}>
              {busy ? <span className="xb-spinner" aria-hidden /> : null}
              {info?.confirm}
            </button>
          </>
        }
      >
        <p className="text-sm leading-6 text-gray-600">{info?.body}</p>
      </Modal>

      <Modal open={Boolean(details)} onClose={() => setDetails(null)} title="User details" wide footer={<button type="button" className="xb xb--outline xb--sm" onClick={() => setDetails(null)}>Close</button>}>
        {details && <UserDetails id={details.id} />}
      </Modal>
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <UsersPage />
    </Suspense>
  );
}
