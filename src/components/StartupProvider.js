"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import PageLoader from "./PageLoader";
import { api } from "../lib/api";
import { ACTIVE_STARTUP_KEY, apiMessage } from "../lib/format";

const StartupContext = createContext(null);

export function StartupProvider({ children }) {
  const [user, setUser] = useState(null);
  const [startups, setStartups] = useState([]);
  const [startup, setStartup] = useState(null);
  const [validation, setValidation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const reload = useCallback(async (preferredId) => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const [userRes, listRes] = await Promise.all([
        api.get("/user"),
        api.get("/startup"),
      ]);
      if (currentRequest !== requestId.current) return;
      const list = Array.isArray(listRes.data) ? listRes.data : [];
      setUser(userRes.data);
      setStartups(list);

      const fromUrl =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("startupId")
          : null;
      const saved =
        preferredId ||
        fromUrl ||
        (typeof window !== "undefined"
          ? localStorage.getItem(ACTIVE_STARTUP_KEY)
          : null);
      const chosen = saved
        ? list.find((item) => item.id === saved) || { id: saved }
        : list[list.length - 1];

      if (!chosen?.id) {
        setStartup(null);
        setValidation(null);
        return;
      }

      localStorage.setItem(ACTIVE_STARTUP_KEY, chosen.id);
      const detail = await api.get(`/startup/${chosen.id}/detail`);
      if (currentRequest !== requestId.current) return;
      setStartup(detail.data);

      try {
        const report = await api.get(
          `/startups/${chosen.id}/idea-validation`,
        );
        if (currentRequest !== requestId.current) return;
        setValidation(report.data);
      } catch (reportError) {
        if (currentRequest !== requestId.current) return;
        if (reportError.response?.status === 404) {
          setValidation(detail.data?.validationReport || null);
        } else {
          throw reportError;
        }
      }
    } catch (loadError) {
      if (currentRequest !== requestId.current) return;
      if (
        loadError.response?.status === 401 &&
        typeof window !== "undefined"
      ) {
        window.location.href = "/auth/Login";
        return;
      }
      setError(apiMessage(loadError, "Could not load your startup"));
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) reload();
    });
    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [reload]);

  return (
    <StartupContext.Provider
      value={{ user, startups, startup, validation, loading, error, reload }}
    >
      {children}
    </StartupContext.Provider>
  );
}

export function useStartup() {
  const value = useContext(StartupContext);
  if (!value) {
    throw new Error("useStartup must be used inside StartupProvider");
  }
  return value;
}

export function StartupGate({ children }) {
  const value = useStartup();
  if (value.loading) {
    return <PageLoader label="Loading your startup..." />;
  }
  if (value.error) {
    return <div className="p-6 text-sm text-red-600">{value.error}</div>;
  }
  if (!value.startup) {
    return (
      <div className="m-5 rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Create a startup to get started</h2>
        <p className="mt-2 text-sm text-gray-500">Your startup workspace and planning tools will appear here.</p>
        <Link href="/main" className="mt-5 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
          Create your startup
        </Link>
      </div>
    );
  }
  return typeof children === "function" ? children(value) : children;
}

export function StartupRequiredBanner() {
  const { startups, loading, error } = useStartup();
  if (loading || error || startups.length > 0) return null;

  return (
    <div className="flex flex-col gap-3 border-b border-indigo-100 bg-indigo-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-700">Create your startup to unlock the workspace tools.</p>
      <Link href="/main" className="inline-flex w-fit rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
        Create startup
      </Link>
    </div>
  );
}
