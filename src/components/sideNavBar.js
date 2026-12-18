"use client";
import React from "react";
import {
  RiMenuFold2Line,
  RiMenuFoldLine,
  RiPriceTag3Line,
  RiRocketLine,
  RiLayoutLine,
} from "react-icons/ri";
import { MdOutlineColorLens, MdOutlineDashboard } from "react-icons/md";
import { TbSpeakerphone } from "react-icons/tb";
import { CgLoadbarSound } from "react-icons/cg";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiSearch } from "react-icons/fi";
import { GrDocumentText } from "react-icons/gr";
import { BiLineChart } from "react-icons/bi";
import { IoSettingsOutline } from "react-icons/io5";

const items = [
  { icon: MdOutlineDashboard, label: "Overview", page: "/app/Overview" },
  { icon: FiSearch, label: "Idea Validation", page: "/app/IdeaValidation" },
  { icon: GrDocumentText, label: "Business Plan", page: "/app/Businessplan" },
  { icon: MdOutlineColorLens, label: "Brand & Design", page: "/app/Brand&Design" },
  { icon: BiLineChart, label: "Financials", page: "/app/Financials" },
  { icon: RiLayoutLine, label: "Website", page: "/app/Website" },
  { icon: TbSpeakerphone, label: "Marketing", page: "/app/Marketing" },
  { icon: RiRocketLine, label: "Launch Plan", page: "/app/LaunchPlan" },
  { icon: CgLoadbarSound, label: "Growth & Scaling", page: "/app/Growth&Scaling" },
];

const secondary = [
  { icon: RiPriceTag3Line, label: "Pricing", page: "/app/Subscription" },
  { icon: IoSettingsOutline, label: "Settings", page: "/app/setting" },
];

function SideNavBar({ setnavOpen, nav }) {
  const path = usePathname();
  const expanded = nav === null ? true : nav;
  const mobileOpen = nav === true;

  function closeOnMobile() {
    if (window.innerWidth < 1024) setnavOpen(false);
  }

  function itemClass(active) {
    return `mx-2 flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
      expanded ? "" : "lg:justify-center lg:px-0"
    } ${
      active
        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    }`;
  }

  function renderLink(item) {
    const active = path === item.page;
    const Icon = item.icon;
    return (
      <Link
        key={item.page}
        href={item.page}
        title={item.label}
        onClick={closeOnMobile}
        className={itemClass(active)}
      >
        <Icon className="size-5 shrink-0" />
        {expanded && <span className="truncate">{item.label}</span>}
      </Link>
    );
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:z-30 ${
        expanded ? "w-64" : "w-[4.5rem]"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
    >
      <div
        className={`flex h-16 shrink-0 items-center border-b border-slate-200 dark:border-slate-800 ${
          expanded ? "justify-between px-4" : "justify-center"
        }`}
      >
        {expanded ? (
          <>
            <Link
              href="/app/Overview"
              onClick={closeOnMobile}
              className="bg-linear-to-r from-indigo-500 to-purple-500 bg-clip-text text-2xl font-bold tracking-tight text-transparent"
            >
              Xorvia
            </Link>
            <button
              type="button"
              aria-label="Collapse sidebar"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              onClick={() => setnavOpen(false)}
            >
              <RiMenuFoldLine className="size-5" />
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-label="Expand sidebar"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            onClick={() => setnavOpen(true)}
          >
            <RiMenuFold2Line className="size-5" />
          </button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden py-3">
        {items.map(renderLink)}
        <div className="mx-4 my-2 h-px shrink-0 bg-slate-200 dark:bg-slate-800" />
        {secondary.map(renderLink)}
      </nav>
    </aside>
  );
}

export default SideNavBar;
