"use client";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { FaAngleRight, FaAngleDown } from "react-icons/fa6";
import { TiThMenu } from "react-icons/ti";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { toast } from "sonner";
import { FaUser } from "react-icons/fa";
import { useStartup } from "./StartupProvider";
import Link from "next/link";
import { readAvatar, signOutToHome } from "../lib/clientActions";

function TopNavbar({ tooglenav }) {
  const { user } = useStartup();
  const [avatar, setAvatar] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const initials = user?.name
    ?.split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const sync = () => setAvatar(readAvatar());
    sync();
    window.addEventListener("xorvia-avatar", sync);
    return () => window.removeEventListener("xorvia-avatar", sync);
  }, []);

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    toast.success("Signed out");
    await signOutToHome();
  }

  const pathname = usePathname();
  const labels = {
    Overview: "Overview",
    IdeaValidation: "Idea validation",
    Businessplan: "Business plan",
    "Brand&Design": "Brand & design",
    Financials: "Financials",
    Website: "Website",
    Marketing: "Marketing",
    LaunchPlan: "Launch plan",
    "Growth&Scaling": "Growth & scaling",
    Subscription: "Subscription",
    setting: "Settings",
  };
  const segments = pathname.split("/").filter((part) => part && part !== "app");
  const pageTitle = labels[segments[segments.length - 1]] || "Dashboard";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-7 dark:border-slate-800 dark:bg-slate-900/95">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Toggle sidebar"
          onClick={tooglenav}
          className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <TiThMenu />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 truncate text-xs text-slate-500 dark:text-slate-400">
            <Link href="/app/Overview" className="hover:text-slate-800 dark:hover:text-white">
              Workspace
            </Link>
            <FaAngleRight className="shrink-0 text-[10px]" />
            <span className="truncate">{pageTitle}</span>
          </div>
          <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 md:text-xl dark:text-white">
            {pageTitle}
          </h1>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 rounded-full outline-none">
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-indigo-50 font-sans text-sm font-semibold text-indigo-700 ring-1 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/20">
            {avatar ? (
              <Image
                src={avatar}
                alt=""
                width={40}
                height={40}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              initials || <FaUser />
            )}
          </span>
          <FaAngleDown className="text-slate-500 dark:text-slate-400" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="mt-2 w-48 border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <DropdownMenuLabel className="max-w-40 truncate capitalize">
            {user?.name || "Account"}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/app/setting">Profile</Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={signingOut}
            onSelect={(event) => {
              event.preventDefault();
              handleLogout();
            }}
          >
            {signingOut ? "Signing out..." : "Logout"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

export default TopNavbar;
