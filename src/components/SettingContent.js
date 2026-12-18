
"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  CreditCard,
  Settings2,
  Sparkles,
  UserRound,
} from "lucide-react";
import Settingprofile from './settingprofile'
import Settingstartupdetails from './settingstartupdetails'
import Settingbilling from './settingbilling'
import Settingaccount from './settingaccount'

const TAB_KEYS = ["profile", "startup", "billing", "account"];

export default function SettingContent() {
  const router = useRouter();
  const search = useSearchParams();

  const requested = TAB_KEYS.indexOf(search.get("tab") || "profile");
  const activeTab = requested < 0 ? 0 : requested;
  const tabs = [
    {
      icon: UserRound,
      text: "Profile",
      description: "Personal details and public information",
      comp: <Settingprofile />,
    },
    {
      icon: Building2,
      text: "Startup",
      description: "Business profile and target market",
      comp: <Settingstartupdetails />,
    },
    {
      icon: CreditCard,
      text: "Billing",
      description: "Plan, payments and invoices",
      comp: <Settingbilling />,
    },
    {
      icon: Settings2,
      text: "Account",
      description: "Security, appearance and preferences",
      comp: <Settingaccount />,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 overflow-hidden rounded-3xl border border-indigo-100/80 bg-gradient-to-r from-indigo-50 via-purple-50 to-white p-6 shadow-sm dark:border-indigo-900/50 dark:from-indigo-950/70 dark:via-slate-900 dark:to-slate-950 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/20">
            <Sparkles size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700 dark:text-indigo-300">
              Workspace controls
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Settings
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Manage your profile, startup, subscription and account preferences
              from one place.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-3xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
          <nav aria-label="Settings navigation" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {tabs.map((item, idx) => {
              const Icon = item.icon;
              const selected = activeTab === idx;
              return (
                <button
                  key={item.text}
                  type="button"
                  onClick={() =>
                    router.replace(`/app/setting?tab=${TAB_KEYS[idx]}`)
                  }
                  className={`group flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 text-left transition-all sm:px-4 ${
                    selected
                      ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/20"
                      : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-800 dark:text-slate-300 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-200"
                  }`}
                  aria-current={selected ? "page" : undefined}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      selected
                        ? "bg-white/18"
                        : "bg-slate-100 text-slate-500 group-hover:bg-white dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="hidden min-w-0 sm:block">
                    <span className="block text-sm font-bold">{item.text}</span>
                    <span
                      className={`mt-0.5 block truncate text-xs ${
                        selected
                          ? "text-white/75"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {item.description}
                    </span>
                  </span>
                  <span className="text-xs font-bold sm:hidden">{item.text}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {tabs.map((item, idx) =>
            activeTab === idx ? (
              <div key={item.text} className="min-w-0">
                {item.comp}
              </div>
            ) : null,
          )}
        </section>
      </div>
    </div>
  );
}
