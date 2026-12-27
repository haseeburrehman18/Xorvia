"use client";

import {
  ChartLine,
  Clock,
  Layout,
  LucideFileText,
  LucideRocket,
  Megaphone,
  PaletteIcon,
  Search,
  Check,
  AlertTriangle,
  RotateCw,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import CircularProgress from "../../../components/circularprogress";
import BackgroundParticles from "../../../components/BackgroundParticles";
import { useParams, useRouter } from "next/navigation";
import { generateStartup, retryGenerationModule } from "../../../lib/actions/auth";
import { api } from "../../../lib/api";
import { ACTIVE_STARTUP_KEY } from "../../../lib/format";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000";

const modules = [
  {
    key: "ideaValidation",
    text: "Validating Idea",
    icon: <Search />,
    slug: "idea-validation",
  },
  {
    key: "businessPlan",
    text: "Creating Business Model",
    icon: <LucideFileText />,
    slug: "business-plan",
  },
  {
    key: "brand",
    text: "Designing Brand",
    icon: <PaletteIcon />,
    slug: "brand",
  },
  {
    key: "financials",
    text: "Building Financial Plan",
    icon: <ChartLine />,
    slug: "financials",
  },
  {
    key: "website",
    text: "Structuring Website",
    icon: <Layout />,
    slug: null,
  },
  {
    key: "marketing",
    text: "Planning Marketing",
    icon: <Megaphone />,
    slug: "marketing",
  },
  {
    key: "growthPlan",
    text: "Preparing Growth Strategy",
    icon: <LucideRocket />,
    slug: "growth-plan",
  },
  {
    key: "launchPlan",
    text: "Preparing Launch Roadmap",
    icon: <LucideRocket />,
    slug: "launch-plan",
  },
];

const initialStatuses = Object.fromEntries(
  modules.map(({ key }) => [key, "pending"]),
);

function getModuleKey(value) {
  const normalized = String(value || "")
    .replace(/[-_]/g, "")
    .toLowerCase();
  return modules.find(({ key }) => key.toLowerCase() === normalized)?.key;
}


/* ------------------------------------------------------------------ */
/* Luxury theme: obsidian + a single champagne-gold accent             */
/* All classes are prefixed "lux-" so nothing clashes with globals.css */
/* ------------------------------------------------------------------ */
const luxuryCss = `
@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap");

.lux-root { font-family: "DM Sans", system-ui, sans-serif; }
.lux-serif { font-family: "Cormorant Garamond", Georgia, "Times New Roman", serif; }

@keyframes lux-spin { to { transform: rotate(360deg); } }
@keyframes lux-spin-rev { to { transform: rotate(-360deg); } }
@keyframes lux-breathe {
  0%, 100% { opacity: .35; transform: scale(.92); }
  50%      { opacity: .75; transform: scale(1.08); }
}
@keyframes lux-float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-6px); }
}
@keyframes lux-shine {
  0%   { transform: translateX(-160%) skewX(-20deg); }
  60%, 100% { transform: translateX(260%) skewX(-20deg); }
}
@keyframes lux-node-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(74,108,247,.5), 0 0 35px #4a6cf7; }
  70%  { box-shadow: 0 0 0 16px rgba(74,108,247,0), 0 0 35px #4a6cf7; }
  100% { box-shadow: 0 0 0 0 rgba(74,108,247,0), 0 0 35px #4a6cf7; }
}
@keyframes lux-done-glow {
  0%, 100% { box-shadow: 0 0 22px rgba(15,215,114,.55); }
  50%      { box-shadow: 0 0 40px rgba(15,215,114,.9); }
}
@keyframes lux-title {
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}
@keyframes lux-dot {
  0%, 100% { opacity: .3; transform: translateY(0) scale(.8); }
  50%      { opacity: 1;  transform: translateY(-6px) scale(1); }
}

.lux-arc {
  background: conic-gradient(from 0deg, transparent 0deg, transparent 200deg, rgba(74,108,247,.2) 260deg, #7c6cff 360deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px));
          mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px));
  animation: lux-spin 7s linear infinite;
}
.lux-arc-rev {
  background: conic-gradient(from 0deg, transparent 0deg, transparent 250deg, rgba(74,108,247,.1) 310deg, rgba(157,108,255,.7) 360deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px));
          mask: radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px));
  animation: lux-spin-rev 13s linear infinite;
}
.lux-ticks {
  border: 1px dashed rgba(74,108,247,.3);
  animation: lux-spin-rev 90s linear infinite;
}
.lux-glow { animation: lux-breathe 5s ease-in-out infinite; }
.lux-orbit-a { animation: lux-spin 11s linear infinite; }
.lux-orbit-b { animation: lux-spin-rev 17s linear infinite; }
.lux-orbit-c { animation: lux-spin 26s linear infinite; }
.lux-float { animation: lux-float 6s ease-in-out infinite; }
.lux-shine-bar {
  position: absolute; top: 0; bottom: 0; left: 0; width: 38%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent);
  animation: lux-shine 5s ease-in-out infinite;
}
.lux-diamond {
  width: 7px; height: 7px; transform: rotate(45deg);
  background: linear-gradient(135deg, #eef2ff, #4a6cf7);
  box-shadow: 0 0 15px #4a6cf7;
}
.lux-title { animation: none; }
.lux-title-shimmer {
  background: linear-gradient(100deg, #ffffff 0%, #ffffff 35%, #c7d2fe 50%, #ffffff 65%, #ffffff 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent;
  animation: lux-title 7s linear infinite;
}
.lux-node-active { animation: lux-node-pulse 2.2s ease-out infinite; }
.lux-node-done { animation: lux-done-glow 3s ease-in-out infinite; }
.lux-dot { animation: lux-dot 1.4s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .lux-arc, .lux-arc-rev, .lux-ticks, .lux-glow, .lux-orbit-a, .lux-orbit-b,
  .lux-orbit-c, .lux-float, .lux-shine-bar, .lux-title-shimmer, .lux-node-active,
  .lux-node-done, .lux-dot { animation: none !important; }
}
`;

function Page() {
  const { id } = useParams();
  const startupId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const [statuses, setStatuses] = useState(initialStatuses);
  const [reasons, setReasons] = useState({});
  const [finished, setFinished] = useState(false);
  const [connectionError, setConnectionError] = useState("");
  const [retryingAll, setRetryingAll] = useState(false);
  const [userPlan, setUserPlan] = useState(null);
  const canRetryGeneration = Boolean(userPlan && userPlan !== "FREE");
  const started = useRef(false);
  const redirected = useRef(false);

  useEffect(() => {
    let active = true;
    api.get("/user")
      .then(({ data }) => {
        if (active) setUserPlan(data?.plan || "FREE");
      })
      .catch(() => {
        if (active) setUserPlan("FREE");
      });
    return () => { active = false; };
  }, []);

  const goToOverview = useCallback(() => {
    if (redirected.current) return;
    redirected.current = true;
    localStorage.setItem(ACTIVE_STARTUP_KEY, startupId);
    router.push(`/app/Overview?startupId=${startupId}`);
  }, [router, startupId]);

  // Merge what the server knows about the job into the visible statuses.
  // "generating" and "retrying" are client-side states and are kept until the
  // server reports an outcome for that step.
  const applyJob = useCallback(
    (job) => {
      if (!job) return;
      setStatuses((current) => {
        const next = { ...current };
        for (const key of job.completedModules || []) if (key in next) next[key] = "completed";
        for (const key of job.failedModules || []) if (key in next) next[key] = "failed";
        return next;
      });
      setReasons(job.moduleErrors || {});
      const done = job.status === "DONE" || job.status === "FAILED";
      setFinished(done);
      if (job.status === "DONE" && (job.failedModules || []).length === 0) goToOverview();
      if (job.status === "FAILED" && job.errorMessage) setConnectionError(job.errorMessage);
    },
    [goToOverview],
  );

  const startGeneration = useCallback(async () => {
    setConnectionError("");
    const result = await generateStartup(startupId);
    if (!result.success) {
      setConnectionError(
        Array.isArray(result.message) ? result.message.join(", ") : result.message || "Generation request failed",
      );
      return;
    }
    applyJob(result.data);
  }, [startupId, applyJob]);

  useEffect(() => {
    if (!startupId) return undefined;
    const socket = io(SOCKET_URL, { transports: ["websocket"] });

    socket.on("connect", () => {
      socket.emit("subscribe-startup", startupId);
      // Reconnects re-subscribe only; the server also ignores a second start
      // request while a run is in progress.
      if (!started.current) {
        started.current = true;
        startGeneration();
      }
    });
    socket.on("connect_error", (error) => setConnectionError(error.message));
    socket.on("module-update", (payload) => {
      const key = getModuleKey(payload?.module);
      if (!key) return;
      if (payload.status === "completed") {
        setStatuses((current) => ({ ...current, [key]: "completed" }));
      } else if (payload.status === "retrying") {
        setStatuses((current) => ({ ...current, [key]: "retrying" }));
      } else if (payload.status === "failed") {
        setStatuses((current) => ({ ...current, [key]: "failed" }));
        if (payload.error) setReasons((current) => ({ ...current, [key]: payload.error }));
      }
    });
    socket.on("generation-failed", (payload) => {
      setFinished(true);
      setConnectionError(payload?.error || "Generation stopped unexpectedly.");
    });
    socket.on("generation-done", (job) => applyJob(job));

    // Polling covers missed socket events and page reloads mid-run.
    const poll = setInterval(async () => {
      try {
        const { data } = await api.get(`/startup/${startupId}/generation`);
        applyJob(data);
      } catch {
        // The socket remains the primary channel; try again next tick.
      }
    }, 4000);

    return () => {
      clearInterval(poll);
      socket.disconnect();
    };
  }, [startupId, startGeneration, applyJob]);

  const retryModule = useCallback(
    async (step) => {
      if (!canRetryGeneration) return;
      if (!step.slug) return;
      setStatuses((current) => ({ ...current, [step.key]: "generating" }));
      setConnectionError("");
      const result = await retryGenerationModule(startupId, step.key);
      if (!result.success) {
        setStatuses((current) => ({ ...current, [step.key]: "failed" }));
        setReasons((current) => ({
          ...current,
          [step.key]: Array.isArray(result.message) ? result.message.join(", ") : result.message,
        }));
        return;
      }
      applyJob(result.data?.job);
    },
    [startupId, applyJob, canRetryGeneration],
  );

  async function retryAllFailed() {
    if (!canRetryGeneration) return;
    setRetryingAll(true);
    // Sequential on purpose: later sections depend on earlier ones.
    for (const step of modules) {
      if (step.slug && statuses[step.key] === "failed") {
        await retryModule(step);
      }
    }
    setRetryingAll(false);
  }

  const trackedModules = modules.filter((step) => step.slug);
  const completedCount = trackedModules.filter((step) => statuses[step.key] === "completed").length;
  const failedModules = trackedModules.filter((step) => statuses[step.key] === "failed");
  const counter = Math.round((completedCount / trackedModules.length) * 100);
  const activeKey =
    modules.find((step) => ["generating", "retrying"].includes(statuses[step.key]))?.key ??
    modules.find((step) => step.slug && statuses[step.key] === "pending")?.key;
  const activeModule = modules.find((step) => step.key === activeKey);
  const needsAttention = failedModules.length > 0 && (finished || !activeKey);
  const statusLine = needsAttention
    ? `${failedModules.length} section${failedModules.length > 1 ? "s" : ""} need${failedModules.length > 1 ? "" : "s"} another try`
    : statuses[activeKey] === "retrying"
      ? `Retrying ${activeModule?.text.toLowerCase()}...`
      : `${activeModule?.text ?? "Finishing up"}...`;
  const visibleError =
    connectionError ||
    (!startupId && "No startup ID was found. Open this page with a startup ID in the URL.");

  return (
    <div className="lux-root w-full min-h-screen relative overflow-hidden bg-linear-to-br from-[#090a0f] via-[#111827] to-[#3d5ee8]">
      <style>{luxuryCss}</style>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(74,108,247,0.14),transparent_70%),radial-gradient(ellipse_55%_45%_at_90%_100%,rgba(157,108,255,0.18),transparent_70%),radial-gradient(ellipse_50%_45%_at_5%_90%,rgba(61,94,232,0.18),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(8,6,32,0.55)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-indigo-300/50 to-transparent" />
      <BackgroundParticles />

      {/* Stepper */}
      <div className="relative z-10 mx-auto mt-6 w-fit max-w-full lg:absolute lg:left-10 lg:top-24 lg:mt-0">
        <div className="rounded-3xl border border-white/10 bg-white/4 px-6 py-6 shadow-[0_24px_70px_rgba(6,3,30,0.45)] backdrop-blur-xl">
          <ol className="flex flex-col">
            {modules.map((item, index) => {
              const status = statuses[item.key];
              const completed = status === "completed";
              const failed = status === "failed";
              const retrying = status === "retrying";
              const active = status === "generating" || retrying || (!completed && !failed && item.key === activeKey);
              const reason = failed ? reasons[item.key] : "";
              return (
                <li key={item.key} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-12 w-12 rounded-full flex items-center justify-center transition-all duration-700 shrink-0 border ${
                        completed
                          ? "lux-node-done bg-linear-to-br from-emerald-300 to-green-500 text-white border-emerald-200/60"
                          : failed
                            ? "bg-linear-to-br from-rose-400 to-red-600 text-white border-red-200/50 shadow-[0_0_30px_rgba(239,68,68,0.55)]"
                            : active
                              ? "lux-node-active bg-linear-to-br from-indigo-300 to-indigo-500 text-white border-indigo-100/70"
                              : "bg-[#1f2a44]/60 text-gray-300/80 border-white/10"
                      }`}
                    >
                      <div className="relative h-12 w-12 rounded-full flex items-center justify-center">
                        <div className={`transition-all duration-300 [&>svg]:h-5 [&>svg]:w-5 ${completed ? "opacity-0 scale-50" : "opacity-100 scale-100"}`}>
                          {failed ? <AlertTriangle /> : retrying ? <RotateCw className="animate-spin" /> : item.icon}
                        </div>
                        <Check
                          size={22}
                          strokeWidth={2.5}
                          className={`absolute text-white transition-all duration-500 ease-out ${
                            completed ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 -rotate-90"
                          }`}
                        />
                      </div>
                    </div>
                    {index !== modules.length - 1 && (
                      <div
                        className={`w-0.5 rounded-full transition-colors duration-700 ${reason ? "h-9" : "h-5"} ${
                          completed ? "bg-linear-to-b from-green-400 to-green-400/30" : "bg-white/15"
                        }`}
                      />
                    )}
                  </div>
                  <div className={`flex min-h-12 flex-col justify-center ${reason ? "pb-2" : ""}`}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3
                        className={`lux-serif font-semibold text-xl tracking-wide whitespace-nowrap transition-colors duration-500 ${
                          completed || active || failed ? "text-white" : "text-gray-500"
                        }`}
                      >
                        {item.text}
                      </h3>
                      {retrying && <span className="font-sans text-xs italic text-indigo-200">retrying automatically…</span>}
                      {failed && item.slug && canRetryGeneration && (
                        <button
                          type="button"
                          onClick={() => retryModule(item)}
                          disabled={retryingAll}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-300/30 bg-red-400/15 px-3 py-1 font-sans text-xs font-semibold text-red-100 transition-colors hover:bg-red-400/35 disabled:opacity-50 cursor-pointer"
                        >
                          <RotateCw size={12} aria-hidden /> Retry
                        </button>
                      )}
                      {status === "generating" && <span className="font-sans text-xs italic text-indigo-200">regenerating…</span>}
                    </div>
                    {reason && <p className="mt-0.5 max-w-64 font-sans text-xs text-red-200/80">{reason}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Centre stage */}
      <div className="relative z-10 flex flex-col justify-center items-center p-4 pt-10">
        <div className="relative flex items-center justify-center w-56 h-56">
          <div className="lux-glow absolute w-36 h-36 rounded-full bg-indigo-400/30 blur-[50px]"></div>
          <div className="absolute w-56 h-56 rounded-full border border-indigo-400/20"></div>
          <div className="lux-arc absolute w-56 h-56 rounded-full"></div>
          <div className="lux-arc-rev absolute w-48 h-48 rounded-full"></div>
          <div className="lux-ticks absolute w-52 h-52 rounded-full"></div>
          <div className="absolute w-40 h-40 rounded-full border-2 border-indigo-400 shadow-[0_0_25px_rgba(74,108,247,.5),inset_0_0_30px_rgba(74,108,247,.12)]"></div>
          <div className="lux-orbit-a absolute w-56 h-56">
            <div className="lux-diamond absolute -top-1 left-1/2 -translate-x-1/2"></div>
          </div>
          <div className="lux-orbit-b absolute w-48 h-48">
            <div className="lux-diamond absolute -bottom-1 left-1/2 -translate-x-1/2 scale-75"></div>
          </div>
          <div className="lux-orbit-c absolute w-52 h-52">
            <div className="absolute top-1/2 -right-0.5 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-200 shadow-[0_0_12px_#4a6cf7]"></div>
          </div>
          <div className="absolute w-32 h-32 rounded-full overflow-hidden">
            <div className="lux-shine-bar"></div>
          </div>
          <div className="lux-float relative z-20">
            <img src="/images/logo.png" alt="logo" className="h-24 object-contain drop-shadow-[0_0_25px_#4a6cf7]" />
          </div>
        </div>

        <h1 className="lux-serif lux-title-shimmer font-bold text-4xl sm:text-5xl md:text-6xl pt-8 mb-5 tracking-tight text-center">
          {needsAttention ? "Almost there" : "Building Your Business..."}
        </h1>
        <div
          className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2 backdrop-blur-md ${
            needsAttention ? "border-red-300/30 bg-red-500/10" : "border-white/10 bg-white/6"
          }`}
          role="status"
          aria-live="polite"
        >
          <span className="relative flex h-2 w-2">
            {!needsAttention && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-300 opacity-70"></span>}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${needsAttention ? "bg-red-300" : "bg-indigo-300"}`}></span>
          </span>
          <p className="text-sm text-gray-200 tracking-wide">{statusLine}</p>
        </div>

        <div className="mt-4">
          <CircularProgress percentage={counter} />
        </div>

        {needsAttention && (
          <div className="mb-2 flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-6 py-5 text-center backdrop-blur-md">
            <p className="text-sm text-gray-200">
              {canRetryGeneration
                ? "We already retried automatically. You can try the failed sections again, or continue and regenerate them later from their pages."
                : "Some sections need another try. Retry is available on paid plans, or you can continue to your dashboard."}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {canRetryGeneration && (
                <button type="button" onClick={retryAllFailed} disabled={retryingAll} className="xb xb--primary">
                  {retryingAll ? (
                    <>
                      <span className="xb-spinner" aria-hidden /> Retrying…
                    </>
                  ) : (
                    <>
                      <RotateCw size={16} aria-hidden /> Retry failed sections
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={goToOverview}
                className="xb border-white/20 text-white hover:bg-white/10"
              >
                Continue to dashboard
              </button>
            </div>
          </div>
        )}

        {visibleError && (
          <div className="mt-4 flex max-w-xl flex-col items-center gap-3 rounded-xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-center text-red-200">
            <p>{visibleError}</p>
            {!finished || failedModules.length === 0 ? (
              <button type="button" onClick={startGeneration} className="xb xb--sm border-red-300/30 text-red-100 hover:bg-red-400/20">
                Try again
              </button>
            ) : null}
          </div>
        )}

        {!needsAttention && (
          <>
            <div className="flex items-center justify-center gap-4 mt-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="lux-dot h-2.5 w-2.5 rounded-full bg-indigo-400" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
            <div className="mt-10 flex gap-2 justify-center items-center">
              <Clock className="text-indigo-400 size-5" />
              <span className="text-gray-400">This usually takes 2-3 minutes</span>
            </div>
          </>
        )}
        <div className="mt-6 mb-8 flex max-w-xl items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/4 px-5 py-3 backdrop-blur-md">
          <p className="text-base">💡</p>
          <p className="lux-serif text-gray-300 text-lg italic">
            Did you know? 90% of startups fail due to lack of market research
          </p>
        </div>
      </div>
    </div>
  );
}

export default Page;
