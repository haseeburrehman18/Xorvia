"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  Menu,
  Rocket,
  ServerCog,
  Sparkles,
  Users,
} from "lucide-react";
import AppSidebar from "../layout/AppSidebar";
import ThemeToggle from "../layout/ThemeToggle";
import UserMenu from "../layout/UserMenu";
import PageLoader from "../PageLoader";
import { api } from "../../lib/api";
import { apiMessage } from "../../lib/format";
import { signOutToHome, readAvatar } from "../../lib/clientActions";

const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

const GROUPS = [
  {
    title: "Platform",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", page: "/admin/dashboard" },
      { icon: Users, label: "Users", page: "/admin/users" },
      { icon: CreditCard, label: "Subscriptions", page: "/admin/subscriptions" },
    ],
  },
  {
    title: "Product",
    items: [
      { icon: Rocket, label: "Startups", page: "/admin/startups" },
      { icon: Sparkles, label: "AI generations", page: "/admin/generations" },
    ],
  },
  {
    title: "Operations",
    items: [{ icon: ServerCog, label: "System", page: "/admin/system" }],
  },
];

const TITLES = Object.fromEntries(GROUPS.flatMap((group) => group.items.map((item) => [item.page, item.label])));

function AdminNavbar({ onToggle, user }) {
  const pathname = usePathname();
  const [avatar, setAvatar] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const title = TITLES[pathname] || "Admin";

  useEffect(() => {
    const sync = () => setAvatar(readAvatar());
    sync();
    window.addEventListener("xorvia-avatar", sync);
    return () => window.removeEventListener("xorvia-avatar", sync);
  }, []);

  async function logout() {
    if (signingOut) return;
    setSigningOut(true);
    toast.success("Signed out");
    await signOutToHome();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur-xl md:px-7 dark:border-slate-800 dark:bg-slate-900/85">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onToggle}
          className="flex size-10 items-center justify-center rounded-xl text-slate-600 outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-400 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Link href="/admin/dashboard" className="transition-colors hover:text-indigo-600">Admin</Link>
            <span aria-hidden>/</span>
            <span className="truncate">{title}</span>
          </nav>
          <p className="truncate text-lg font-bold tracking-tight text-slate-900 md:text-xl dark:text-white">{title}</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Link href="/app/Overview" className="xb xb--outline xb--sm hidden sm:inline-flex">
          Open workspace <ExternalLink size={14} aria-hidden />
        </Link>
        <ThemeToggle />
        <UserMenu
          user={user}
          avatar={avatar}
          roleLabel="Administrator"
          onLogout={logout}
          signingOut={signingOut}
          items={[{ label: "Open workspace", href: "/app/Overview", icon: ExternalLink }]}
        />
      </div>
    </header>
  );
}

/** Frame for every /admin page. Non-administrators are sent back to the workspace. */
export default function AdminShell({ children }) {
  const router = useRouter();
  const [nav, setNav] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/user")
      .then((response) => {
        if (!active) return;
        if (response.data?.role !== "ADMIN") {
          router.replace("/app/Overview");
          return;
        }
        setUser(response.data);
      })
      .catch((requestError) => active && setError(apiMessage(requestError, "Could not verify your access")));
    return () => {
      active = false;
    };
  }, [router]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-bold text-gray-900">Admin access unavailable</h1>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
          <Link href="/auth/Login" className="xb xb--primary mt-5">Back to sign in</Link>
        </div>
      </div>
    );
  }
  if (!user) return <PageLoader label="Checking admin access..." />;

  return (
    <AdminContext.Provider value={{ user }}>
      <div className="app-shell flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <AppSidebar nav={nav} setnavOpen={setNav} groups={GROUPS} homeHref="/admin/dashboard" badge="Admin" label="Admin navigation" />
        {nav && <button type="button" aria-label="Close sidebar" className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setNav(false)} />}
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminNavbar user={user} onToggle={() => setNav((open) => !open)} />
          <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}
