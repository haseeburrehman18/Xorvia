"use client";

import Link from "next/link";
import { useStartup } from "../../../components/StartupProvider";

export default function WebsitePage() {
  const { user } = useStartup();
  const allowed = user?.features?.website === true;

  return (
    <main className="m-5 flex min-h-[60vh] items-center justify-center rounded-2xl border bg-white p-8 text-center shadow-sm">
      <section className="max-w-lg">
        <h1 className="text-2xl font-bold text-slate-900">Website builder</h1>
        {allowed ? (
          <p className="mt-3 text-slate-600">
            Website building is included in your plan. This module is planned and isn’t available yet.
          </p>
        ) : (
          <>
            <p className="mt-3 text-slate-600">
              Website building is available on Plus and Pro plans. Upgrade to unlock it when the module is available.
            </p>
            <Link href="/app/Subscription" className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700">
              Upgrade to unlock
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
