"use client";
import { useState } from "react";
import SideNavBar from "@/components/sideNavBar";
import TopNavbar from "@/components/topNavbar";
import { StartupProvider, StartupRequiredBanner, useStartup } from "@/components/StartupProvider";
import PageLoader from "@/components/PageLoader";

function AppPageContent({ children }) {
  const { loading, error, reload } = useStartup();
  if (loading) return <PageLoader label="Loading your workspace..." />;
  if (error) {
    return (
      <section className="m-5 rounded-2xl border border-red-200 bg-white p-6 text-red-700 shadow-sm dark:border-red-900 dark:bg-slate-900 dark:text-red-300">
        <h2 className="font-semibold">We couldn&apos;t load your workspace</h2>
        <p className="mt-2 text-sm">{error}</p>
        <button
          type="button"
          onClick={() => reload()}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
        >
          Try again
        </button>
      </section>
    );
  }
  return children;
}

export default function AdminLayout({ children }) {
  const [nav, setnavOpen] = useState(null);

  return (
    <StartupProvider>
      <div className="app-shell flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <SideNavBar nav={nav} setnavOpen={setnavOpen} />
        {nav && (
          <button
            type="button"
            aria-label="Close sidebar"
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setnavOpen(false)}
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <TopNavbar tooglenav={() => setnavOpen((open) => !open)} />
          <StartupRequiredBanner />
          <main className="min-w-0 flex-1">
            <AppPageContent>{children}</AppPageContent>
          </main>
        </div>
      </div>
    </StartupProvider>
  );
}
