"use client";
import React from "react";
import Link from "next/link";
import { RiPriceTag3Line, RiRocketLine, RiLayoutLine } from "react-icons/ri";
import { MdOutlineColorLens, MdOutlineDashboard } from "react-icons/md";
import { TbSpeakerphone } from "react-icons/tb";
import { CgLoadbarSound } from "react-icons/cg";
import { FiSearch } from "react-icons/fi";
import { GrDocumentText } from "react-icons/gr";
import { BiLineChart } from "react-icons/bi";
import { IoSettingsOutline } from "react-icons/io5";
import AppSidebar from "./layout/AppSidebar";
import { useStartup } from "./StartupProvider";

const groups = [
  {
    items: [
      { icon: MdOutlineDashboard, label: "Overview", page: "/app/Overview" },
      { icon: FiSearch, label: "Idea Validation", page: "/app/IdeaValidation" },
      { icon: GrDocumentText, label: "Business Plan", page: "/app/Businessplan" },
      { icon: MdOutlineColorLens, label: "Brand & Design", page: "/app/Brand&Design" },
      { icon: BiLineChart, label: "Financials", page: "/app/Financials" },
      { icon: RiLayoutLine, label: "Website", page: "/app/Website" },
      { icon: TbSpeakerphone, label: "Marketing", page: "/app/Marketing" },
      { icon: RiRocketLine, label: "Launch Plan", page: "/app/LaunchPlan" },
      { icon: CgLoadbarSound, label: "Growth & Scaling", page: "/app/Growth&Scaling" },
    ],
  },
  {
    items: [
      { icon: RiPriceTag3Line, label: "Pricing", page: "/app/Subscription" },
      { icon: IoSettingsOutline, label: "Settings", page: "/app/setting" },
    ],
  },
];

const PLAN_LABEL = { FREE: "Free plan", PLUS: "Starter plan", STARTER: "Starter plan", PRO: "Pro plan" };

function PlanFooter() {
  const { user } = useStartup();
  if (!user) return null;
  const isFree = user.plan === "FREE";
  return (
    <div className="rounded-2xl bg-linear-to-br from-indigo-50 to-purple-50 p-3.5 dark:from-indigo-500/10 dark:to-purple-500/10">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Current plan</p>
      <p className="text-sm font-bold text-slate-900 dark:text-white">{PLAN_LABEL[user.plan] ?? user.plan}</p>
      {isFree && (
        <Link href="/app/Subscription" className="xb xb--primary xb--sm xb--full mt-3">
          Upgrade
        </Link>
      )}
    </div>
  );
}

function SideNavBar({ setnavOpen, nav }) {
  return (
    <AppSidebar
      nav={nav}
      setnavOpen={setnavOpen}
      groups={groups}
      homeHref="/app/Overview"
      footer={<PlanFooter />}
      label="Workspace navigation"
    />
  );
}

export default SideNavBar;
