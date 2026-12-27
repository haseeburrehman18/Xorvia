"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Check, ChevronDown, CreditCard, Menu, Plus, Settings, ShieldCheck, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import UserMenu from "./layout/UserMenu";
import ThemeToggle from "./layout/ThemeToggle";
import { useStartup } from "./StartupProvider";
import { readAvatar, signOutToHome } from "../lib/clientActions";
import { ACTIVE_STARTUP_KEY } from "../lib/format";

const LABELS = {
  Overview: "Overview",
  IdeaValidation: "Idea validation",
  Businessplan: "Business plan",
  "Brand&Design": "Brand & design",
  Financials: "Financials",
  Website: "Website",
  Marketing: "Marketing",
  LaunchPlan: "Launch plan",
  "Growth&Scaling": "Growth & scaling",
  Subscription: "Pricing",
  setting: "Settings",
};

function StartupSwitcher() {
  const { startups, startup, reload } = useStartup();
  const router = useRouter();
  if (!startup) return null;

  function choose(id) {
    if (id === startup.id) return;
    localStorage.setItem(ACTIVE_STARTUP_KEY, id);
    reload(id);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="hidden max-w-56 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 focus-visible:ring-2 focus-visible:ring-indigo-400 sm:flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-xs font-bold text-white">
          {startup.name?.charAt(0).toUpperCase()}
        </span>
        <span className="truncate">{startup.name}</span>
        <ChevronDown size={14} className="shrink-0 text-slate-400" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="mt-2 w-64 rounded-2xl border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <DropdownMenuLabel className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400">Your startups</DropdownMenuLabel>
        {startups.map((item) => (
          <DropdownMenuItem key={item.id} className="cursor-pointer justify-between rounded-lg px-3 py-2" onSelect={() => choose(item.id)}>
            <span className="truncate">{item.name}</span>
            {item.id === startup.id && <Check size={15} className="text-indigo-600" aria-hidden />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer rounded-lg px-3 py-2 text-indigo-700" onSelect={() => router.push("/main")}>
          <Plus size={15} aria-hidden /> New startup
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TopNavbar({ tooglenav }) {
  const { user } = useStartup();
  const [avatar, setAvatar] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const sync = () => setAvatar(readAvatar());
    sync();
    window.addEventListener("xorvia-avatar", sync);
    return () => window.removeEventListener("xorvia-avatar", sync);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    toast.success("Signed out");
    await signOutToHome();
  }

  const segments = pathname.split("/").filter((part) => part && part !== "app");
  const pageTitle = LABELS[segments[segments.length - 1]] || "Dashboard";
  const menuItems = [
    { label: "Profile & settings", href: "/app/setting", icon: User },
    { label: "Billing", href: "/app/setting?tab=billing", icon: CreditCard },
    { label: "Plans & pricing", href: "/app/Subscription", icon: Settings },
    ...(user?.role === "ADMIN" ? [{ label: "Admin panel", href: "/admin/dashboard", icon: ShieldCheck }] : []),
  ];

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-white/85 px-4 backdrop-blur-xl transition-shadow duration-200 md:px-7 dark:bg-slate-900/85 ${
        scrolled ? "border-slate-200 shadow-sm dark:border-slate-800" : "border-slate-200/70 dark:border-slate-800"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={tooglenav}
          className="flex size-10 items-center justify-center rounded-xl text-slate-600 outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-400 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
            <Link href="/app/Overview" className="transition-colors hover:text-indigo-600">
              Workspace
            </Link>
            <span aria-hidden>/</span>
            <span className="truncate">{pageTitle}</span>
          </nav>
          <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 md:text-xl dark:text-white">{pageTitle}</h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <StartupSwitcher />
        <ThemeToggle />
        <UserMenu
          user={user}
          avatar={avatar}
          items={menuItems}
          onLogout={handleLogout}
          signingOut={signingOut}
          roleLabel={user?.plan === "PRO" ? "Pro plan" : user?.plan === "FREE" ? "Free plan" : user ? "Starter plan" : ""}
        />
      </div>
    </header>
  );
}

export default TopNavbar;
