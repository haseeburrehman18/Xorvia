"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { StartupGate } from "../../../components/StartupProvider";
import { RiDownloadLine, RiEditLine } from "react-icons/ri";
import { BsArrowRepeat } from "react-icons/bs";
import { MdOutlineArrowForward, MdOutlineColorLens } from "react-icons/md";
import { FiCheck, FiCopy, FiPlus, FiX } from "react-icons/fi";
import { LuCircleDollarSign, LuFlag, LuTarget } from "react-icons/lu";
import { industryLabel, money, formatCurrency } from "../../../lib/format";
import { useCurrency } from "../../../lib/useCurrency";
import { downloadBusinessPlanPdf } from "../../../lib/pdf/download";
import { generateStartup } from "../../../lib/actions/auth";

// Set href for the null stages to your real routes.
const STAGES = [
  { key: "ideaValidation", name: "Idea Validation", short: "Idea", href: null, about: "Test demand and risks before you build." },
  { key: "businessPlan", name: "Business Plan", short: "Plan", href: "/app/Businessplan", about: "Your model, market and strategy in one document." },
  { key: "brandDesign", name: "Brand & Design", short: "Brand", href: null, about: "Name, colors and voice customers remember." },
  { key: "financialsPlan", name: "Financials Plan", short: "Finance", href: null, about: "Revenue, costs and funding needs." },
  { key: "marketingStrategy", name: "Marketing Strategy", short: "Market", href: "/app/Marketing", about: "Channels and campaigns to reach buyers." },
  { key: "launchRoadmap", name: "Launch Roadmap", short: "Launch", href: "/app/LaunchPlan", about: "Milestones up to launch day." },
  { key: "growthPlan", name: "Growth & Scaling", short: "Growth", href: null, about: "What to do after the first customers." },
];

const DEFAULT_TASKS = ["Talk to 5 target customers", "Finalize website copy", "Assign team roles", "Set a launch date"];
const CARD = "rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md";
const clamp = (v) => (Number.isFinite(Number(v)) ? Math.min(100, Math.max(0, Number(v))) : 0);

function useCountUp(target) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame, start;
    const tick = (time) => {
      start ??= time;
      const t = Math.min((time - start) / 1100, 1);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

function Ring({ value, size = 112, color = "var(--chart-1)", label }) {
  const shown = useCountUp(value ?? 0);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" className="-rotate-90">
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--surface-track)" strokeWidth="3" />
        {shown > 0 && <circle cx="18" cy="18" r="15.9" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray={`${shown} 100`} />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900">{value == null ? "—" : shown}</span>
        <span className="text-[11px] text-slate-500">{label}</span>
      </div>
    </div>
  );
}

function Journey({ stages, selected, onSelect, ready }) {
  const lastDone = stages.findIndex((s) => s.value < 100);
  const reached = lastDone === -1 ? stages.length - 1 : Math.max(lastDone - 1, 0);
  return (
    <div className="overflow-x-auto py-1.5">
      <div className="relative grid min-w-[560px] grid-cols-7">
        <div className="absolute top-5 right-[7.14%] left-[7.14%] h-1 rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-indigo-500 transition-all duration-[1400ms] ease-out" style={{ width: ready ? `${(reached / (stages.length - 1)) * 100}%` : "0%" }} />
        </div>
        {stages.map((s, i) => {
          const complete = s.value >= 100;
          return (
            <button key={s.key} type="button" aria-pressed={selected === s.key} onClick={() => onSelect(s.key)} className="group relative flex cursor-pointer flex-col items-center gap-2">
              <span
                style={{ transitionDelay: `${i * 90}ms` }}
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-500 group-hover:scale-110 ${ready ? "scale-100 opacity-100" : "scale-50 opacity-0"} ${complete ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-600"} ${selected === s.key ? "ring-4 ring-indigo-200" : ""}`}
              >
                {complete ? <FiCheck size={18} /> : `${s.value}%`}
              </span>
              <span className={`text-xs ${selected === s.key ? "font-bold text-indigo-700" : "text-slate-500"}`}>{s.short}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Checklist({ storageKey }) {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) return saved;
    } catch {}
    return DEFAULT_TASKS.map((text, i) => ({ id: i, text, done: false }));
  });
  const [text, setText] = useState("");
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(tasks)); } catch {}
  }, [tasks, storageKey]);

  const done = tasks.filter((t) => t.done).length;
  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: text.trim(), done: false }]);
    setText("");
  }
  return (
    <section className={CARD} data-launch-checklist>
      <div className="flex justify-between">
        <h2 className="font-bold text-slate-900">Launch checklist</h2>
        <span className="text-sm text-slate-500">{done} of {tasks.length} done</span>
      </div>
      <div className="my-3 h-1.5 rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} />
      </div>
      <ul className="space-y-1">
        {tasks.map((t) => (
          <li key={t.id} data-checklist-row className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={t.done} onChange={() => setTasks(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} className="h-4 w-4 accent-emerald-600" />
              <span className={`break-words transition-colors ${t.done ? "text-slate-400 line-through" : "text-slate-700"}`}>{t.text}</span>
            </label>
            <button type="button" aria-label={`Delete ${t.text}`} onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))} className="text-slate-300 hover:text-rose-500">
              <FiX />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a task" aria-label="New task" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <button type="submit" aria-label="Add task" className="rounded-lg bg-indigo-600 px-3 text-white hover:bg-indigo-700"><FiPlus /></button>
      </form>
    </section>
  );
}

function OverviewPage({ startup, user }) {
  const currency = useCurrency();
  const router = useRouter();
  const stages = STAGES.map((s) => ({ ...s, value: Math.round(clamp(startup.progress?.[s.key])) }));
  const overall = Math.round(stages.reduce((sum, s) => sum + s.value, 0) / stages.length);
  const done = stages.filter((s) => s.value >= 100).length;
  const canRegenerate = Boolean(user?.plan && user.plan !== "FREE");
  const [selected, setSelected] = useState(() => (stages.find((s) => s.value < 100) || stages[0]).key);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState("");
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(timer);
  }, []);

  const stage = stages.find((s) => s.key === selected);
  const score = startup.validationReport?.score;
  const yearOne = startup.financials?.year1Revenue;
  const enter = `transition-all duration-700 motion-reduce:transition-none ${ready ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`;

  async function exportPlan() {
    if (!startup.businessPlan) {
      toast.error("Generate a business plan before downloading it");
      router.push("/app/Businessplan");
      return;
    }
    setBusy("pdf");
    try {
      await downloadBusinessPlanPdf({ plan: startup.businessPlan, startupName: startup.name, money: (v) => formatCurrency(v, "USD", currency) });
      toast.success("Business plan downloaded");
    } catch {
      toast.error("Could not create the PDF. Please try again.");
    } finally {
      setBusy("");
    }
  }

  async function regenerate() {
    if (!canRegenerate) {
      toast.error("Regenerating outputs is available on paid plans");
      return;
    }
    setConfirming(false);
    setBusy("regen");
    try {
      const result = await generateStartup(startup.id);
      if (!result.success) return toast.error(result.message || "Could not regenerate");
      router.push(`/processing/${startup.id}`);
    } catch {
      toast.error("Could not regenerate. Please try again.");
    } finally {
      setBusy("");
    }
  }

  async function copySummary() {
    const summary = [
      startup.name,
      startup.description,
      `Target market: ${startup.targetMarket || "—"}`,
      `Progress: ${overall}% (${done}/${stages.length} stages)`,
      score != null && `Validation score: ${score}%`,
    ].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("Summary copied");
    } catch {
      toast.error("Could not copy the summary");
    }
  }

  const button = "flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 active:scale-95 disabled:opacity-60";
  const stats = [
    { icon: <LuTarget />, label: "Validation score", value: score == null ? "—" : `${score}%`, tone: "bg-teal-50 text-teal-600" },
    { icon: <LuCircleDollarSign />, label: "Year 1 revenue", value: yearOne == null ? "—" : money(yearOne, currency), tone: "bg-emerald-50 text-emerald-600" },
    { icon: <MdOutlineColorLens />, label: "Brand identity", value: startup.brand ? "Ready" : "Pending", tone: "bg-fuchsia-50 text-fuchsia-600" },
    { icon: <LuFlag />, label: "Stages completed", value: `${done}/${stages.length}`, tone: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-4 p-4" data-currency={currency}>
      <header className={`flex flex-wrap items-center justify-between gap-3 ${enter}`}>
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-slate-900">Welcome back{user?.name ? `, ${user.name}` : ""}</h1>
          <p className="text-sm text-slate-500">{startup.name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copySummary} className={button}><FiCopy /> Copy summary</button>
          {canRegenerate ? (
            <button type="button" onClick={() => setConfirming(true)} disabled={!!busy} className={button}>
              <BsArrowRepeat className={busy === "regen" ? "animate-spin" : ""} /> Regenerate
            </button>
          ) : (
            <button type="button" onClick={() => router.push("/app/Subscription")} className={button}>
              <BsArrowRepeat /> Upgrade to regenerate
            </button>
          )}
          <button type="button" onClick={exportPlan} disabled={!!busy} className={`${button} !border-indigo-600 !bg-indigo-600 !text-white`}>
            <RiDownloadLine /> {busy === "pdf" ? "Creating PDF..." : "Download plan"}
          </button>
        </div>
      </header>

      {confirming && canRegenerate && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <span>Regenerate all outputs? Your current results may be replaced.</span>
          <span className="flex gap-2">
            <button type="button" onClick={() => setConfirming(false)} className={button}>Cancel</button>
            <button type="button" onClick={regenerate} className={button}>Yes, regenerate</button>
          </span>
        </div>
      )}

      <section className={`${CARD} ${enter}`}>
        <div className="mb-5 flex items-center gap-5">
          <Ring value={overall} label="% complete" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">{overall === 100 ? "Ready to launch" : "Your launch journey"}</h2>
            <p className="text-sm text-slate-500">{done} of {stages.length} stages complete. Select a stage for details.</p>
          </div>
        </div>
        <Journey stages={stages} selected={selected} onSelect={setSelected} ready={ready} />
        <div aria-live="polite" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
          <div>
            <p className="font-semibold text-slate-900">{stage.name}: {stage.value}%</p>
            <p className="text-sm text-slate-500">{stage.about}</p>
          </div>
          {stage.href ? (
            <button type="button" onClick={() => router.push(stage.href)} className={button}>Open {stage.short.toLowerCase()} <MdOutlineArrowForward /></button>
          ) : (
            <span className="text-xs text-slate-400">No page linked yet</span>
          )}
        </div>
      </section>

      <div className={`grid grid-cols-2 gap-4 lg:grid-cols-4 ${enter}`}>
        {stats.map((s) => (
          <div key={s.label} className={`${CARD} motion-safe:hover:-translate-y-1`}>
            <span className={`inline-flex rounded-lg p-2.5 ${s.tone}`}>{s.icon}</span>
            <p className="mt-3 break-words text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className={`grid items-start gap-4 lg:grid-cols-2 ${enter}`}>
        <Checklist storageKey={`overview-tasks:${startup.id}`} />
        <section className={CARD}>
          <div className="flex justify-between gap-3">
            <h2 className="min-w-0 break-words font-bold text-slate-900">About your startup</h2>
            <button type="button" onClick={() => router.push("/app/setting?tab=startup")} className="flex cursor-pointer items-center gap-1 text-xs font-bold text-indigo-600"><RiEditLine /> Edit</button>
          </div>
          <div className="my-3 flex items-center gap-4">
            <Ring value={score == null ? null : clamp(score)} size={88} color="var(--chart-4)" label="idea score" />
            <div>
              <span className="inline-block rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">{industryLabel(startup.industry)}</span>
              <p className="mt-1 text-sm text-slate-600">{startup.validationReport?.verdictLabel || "Not validated yet"}</p>
            </div>
          </div>
          <p className="text-sm text-slate-600">{startup.description}</p>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="font-semibold text-slate-700">Target market</dt><dd className="text-slate-500">{startup.targetMarket}</dd></div>
            <div><dt className="font-semibold text-slate-700">Budget range</dt><dd className="text-slate-500">{startup.budgetRange}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup, user }) => <OverviewPage key={startup.id} startup={startup} user={user} />}
    </StartupGate>
  );
}
