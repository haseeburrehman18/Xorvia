"use client";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

function initialsOf(name) {
  return (
    (name || "")
      .split(" ")
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
}

/** Avatar button with an account dropdown. `items` are { label, href, icon }. */
export default function UserMenu({ user, avatar, items = [], onLogout, signingOut, roleLabel }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="group flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-400 data-[state=open]:bg-slate-100 dark:hover:bg-slate-800 dark:data-[state=open]:bg-slate-800">
        <span className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-sm font-semibold text-white shadow-sm">
          {avatar ? (
            <Image src={avatar} alt="" width={36} height={36} unoptimized className="h-full w-full object-cover" />
          ) : (
            initialsOf(user?.name)
          )}
        </span>
        <span className="hidden min-w-0 text-left leading-tight md:block">
          <span className="block max-w-32 truncate text-sm font-semibold text-slate-900 dark:text-white">
            {user?.name || "Account"}
          </span>
          {roleLabel && <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">{roleLabel}</span>}
        </span>
        <ChevronDown size={15} className="text-slate-400 transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="mt-2 w-64 rounded-2xl border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <DropdownMenuLabel className="px-3 py-2.5">
          <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.name || "Account"}</span>
          <span className="block truncate text-xs font-normal text-slate-500 dark:text-slate-400">{user?.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.map(({ label, href, icon: Icon }) => (
          <DropdownMenuItem key={href} asChild className="cursor-pointer rounded-lg px-3 py-2">
            <Link href={href}>
              {Icon && <Icon size={16} className="text-slate-500" aria-hidden />}
              {label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={signingOut}
          className="cursor-pointer rounded-lg px-3 py-2 text-rose-600 focus:bg-rose-50 focus:text-rose-700 dark:focus:bg-rose-500/10"
          onSelect={(event) => {
            event.preventDefault();
            onLogout();
          }}
        >
          <LogOut size={16} aria-hidden />
          {signingOut ? "Signing out..." : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
