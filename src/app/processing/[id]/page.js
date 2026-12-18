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
} from "lucide-react";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import CircularProgress from "../../../components/circularprogress";
import BackgroundParticles from "../../../components/BackgroundParticles";
import { useParams, useRouter } from "next/navigation";
import { generateStartup } from "../../../lib/actions/auth";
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

function getEventValue(payload) {
  return payload?.data || payload?.value || payload;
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
  const [statuses, setStatuses] = useState(initialStatuses);
  const [results, setResults] = useState({});
  const [connectionError, setConnectionError] = useState("");
  const startupId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();

  useEffect(() => {
    const id = startupId;
    if (!id) {
      console.error(
        "[processing] Cannot start generation: startupId is missing",
      );
      return undefined;
    }

    console.log("[processing] Connecting socket", {
      url: SOCKET_URL,
      startupId: id,
    });

    const socket = io(SOCKET_URL, { transports: ["websocket"] });

    const updateModule = (payload, forcedStatus) => {
      console.log("[processing] module event", payload);
      const moduleKey = getModuleKey(
        payload?.module || payload?.moduleName || payload?.name,
      );
      if (!moduleKey) return;
      const status = forcedStatus || payload?.status;

      if (!moduleKey || !status) {
        console.warn("[processing] Ignored module event", {
          payload,
          moduleKey,
          status,
        });
        return;
      }

      setStatuses((current) => ({ ...current, [moduleKey]: status }));

      if (payload) {
        setResults((current) => ({
          ...current,
          [moduleKey]: getEventValue(payload),
        }));
      }
    };

    socket.on("connect", async () => {
      console.log("[processing] Socket connected", socket.id);
      setConnectionError("");
      socket.emit("subscribe-startup", id);
      console.log("[processing] Subscribed to startup", id);

      try {
        const result = await generateStartup(id);
        if (!result.success) {
          throw new Error(result.message || "Generation request failed");
        }
        console.log("[processing] Generation request accepted", result.data);
      } catch (error) {
        console.error("[processing] Generation request failed", error);
        setConnectionError(error.message);
      }
    });

    socket.on("connect_error", (error) => {
      console.error("[processing] Socket connection failed", error);
      setConnectionError(error.message);
    });

    socket.on("disconnect", (reason) =>
      console.warn("[processing] Socket disconnected", reason),
    );

    socket.on("module-update", (payload) => updateModule(payload));

    socket.on("generation-failed", (payload) =>
      updateModule(payload, "failed"),
    );

    socket.on("generation-done", (payload) => {
      console.log("Generation done event received:", payload);
      setResults((current) => ({
        ...current,
        generation: getEventValue(payload),
      }));
      localStorage.setItem(ACTIVE_STARTUP_KEY, id);
      setStatuses((current) =>
        Object.fromEntries(
          Object.entries(current).map(([key, status]) => [
            key,
            key === "website" || status === "failed" ? status : "completed",
          ]),
        ),
      );
      router.push(`/app/Overview?startupId=${id}`);
    });

    return () => socket.disconnect();
  }, [startupId]);

  const trackedModules = modules.filter((module) => module.slug);

  const completedCount = Object.values(statuses).filter(
    (status) => status === "completed",
  ).length;

  const counter = Math.round((completedCount / trackedModules.length) * 100);

  const activeStep = Math.min(completedCount, modules.length - 1);

  const visibleError =
    connectionError ||
    (!startupId &&
      "No startup ID was found. Open this page with a startup ID in the URL.");

  const retryModule = async (module) => {
    console.log("[processing] Retrying module", {
      startupId,
      module: module.key,
    });
    if (!module.slug) return;
    setStatuses((current) => ({ ...current, [module.key]: "generating" }));

    try {
      const result = await generateStartup(startupId, module.slug);
      if (!result.success) {
        throw new Error(result.message || "Generation request failed");
      }
      console.log("[processing] Module retry accepted", result.data);
    } catch (error) {
      console.error("[processing] Module retry failed", error);
      setStatuses((current) => ({ ...current, [module.key]: "failed" }));
      setConnectionError(error.message);
    }
  };

  return (
    <div className="lux-root w-full min-h-screen relative overflow-hidden bg-linear-to-br from-[#090a0f] via-[#111827] to-[#3d5ee8]">
      <style>{luxuryCss}</style>

      {/* Depth: vignette + soft light pools from the landing-page palette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(74,108,247,0.14),transparent_70%),radial-gradient(ellipse_55%_45%_at_90%_100%,rgba(157,108,255,0.18),transparent_70%),radial-gradient(ellipse_50%_45%_at_5%_90%,rgba(61,94,232,0.18),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(8,6,32,0.55)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-indigo-300/50 to-transparent" />

      <BackgroundParticles />

      {/* Stepper */}
      <div className="relative z-10 mx-auto mt-6 w-fit lg:absolute lg:left-10 lg:top-24 lg:mt-0">
        <div className="rounded-3xl border border-white/10 bg-white/4 px-6 py-6 shadow-[0_24px_70px_rgba(6,3,30,0.45)] backdrop-blur-xl">
          <div className="flex flex-col">
            {modules.map((item, index) => {
              const status = statuses[item.key];
              const completed = status === "completed";
              const failed = status === "failed";
              const active =
                status === "generating" || (!completed && index === activeStep);

              return (
                <div key={item.text} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`
                        h-12 w-12 rounded-full flex items-center justify-center
                        transition-all duration-700 shrink-0 border
                        ${
                          completed
                            ? "lux-node-done bg-linear-to-br from-emerald-300 to-green-500 text-white border-emerald-200/60"
                            : failed
                              ? "bg-linear-to-br from-rose-400 to-red-600 text-white border-red-200/50 shadow-[0_0_30px_rgba(239,68,68,0.55)]"
                              : active
                                ? "lux-node-active bg-linear-to-br from-indigo-300 to-indigo-500 text-white border-indigo-100/70"
                                : "bg-[#1f2a44]/60 text-gray-300/80 border-white/10"
                        }
                      `}
                    >
                      <div className="relative h-12 w-12 rounded-full flex items-center justify-center">
                        <div
                          className={`transition-all duration-300 [&>svg]:h-5 [&>svg]:w-5 ${
                            completed
                              ? "opacity-0 scale-50"
                              : "opacity-100 scale-100"
                          }`}
                        >
                          {failed ? "!" : item.icon}
                        </div>

                        <Check
                          size={22}
                          strokeWidth={2.5}
                          className={`absolute text-white transition-all duration-500 ease-out ${
                            completed
                              ? "opacity-100 scale-100 rotate-0"
                              : "opacity-0 scale-50 -rotate-90"
                          }`}
                        />
                      </div>
                    </div>

                    {index !== modules.length - 1 && (
                      <div
                        className={`w-0.5 h-5 rounded-full transition-colors duration-700 ${
                          completed
                            ? "bg-linear-to-b from-green-400 to-green-400/30"
                            : "bg-white/15"
                        }`}
                      />
                    )}
                  </div>

                  <div className="h-12 flex items-center">
                    <h3
                      className={`lux-serif font-semibold text-xl tracking-wide whitespace-nowrap transition-colors duration-500 ${
                        completed || active ? "text-white" : "text-gray-500"
                      }`}
                    >
                      {item.text}{" "}
                      {failed && (
                        <span className="text-red-300 text-base italic">
                          (failed)
                        </span>
                      )}
                      {failed && item.slug && (
                        <button
                          type="button"
                          onClick={() => retryModule(item)}
                          className="ml-3 rounded-full border border-red-300/30 bg-red-400/15 px-3 py-1 font-sans text-xs font-medium text-red-100 transition-colors hover:bg-red-400/35 cursor-pointer"
                        >
                          Retry
                        </button>
                      )}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Centre stage */}
      <div className="relative z-10 flex flex-col justify-center items-center p-4 pt-10">
        <div className="relative flex items-center justify-center w-56 h-56">
          {/* Background Glow */}
          <div className="lux-glow absolute w-36 h-36 rounded-full bg-indigo-400/30 blur-[50px]"></div>

          {/* Static hairline ring */}
          <div className="absolute w-56 h-56 rounded-full border border-indigo-400/20"></div>

          {/* Rotating comet arc (outer) */}
          <div className="lux-arc absolute w-56 h-56 rounded-full"></div>

          {/* Counter-rotating arc */}
          <div className="lux-arc-rev absolute w-48 h-48 rounded-full"></div>

          {/* Dashed tick ring */}
          <div className="lux-ticks absolute w-52 h-52 rounded-full"></div>

          {/* Inner ring */}
          <div className="absolute w-40 h-40 rounded-full border-2 border-indigo-400 shadow-[0_0_25px_rgba(74,108,247,.5),inset_0_0_30px_rgba(74,108,247,.12)]"></div>

          {/* Orbit 1 */}
          <div className="lux-orbit-a absolute w-56 h-56">
            <div className="lux-diamond absolute -top-1 left-1/2 -translate-x-1/2"></div>
          </div>

          {/* Orbit 2 */}
          <div className="lux-orbit-b absolute w-48 h-48">
            <div className="lux-diamond absolute -bottom-1 left-1/2 -translate-x-1/2 scale-75"></div>
          </div>

          {/* Orbit 3 */}
          <div className="lux-orbit-c absolute w-52 h-52">
            <div className="absolute top-1/2 -right-0.5 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-200 shadow-[0_0_12px_#4a6cf7]"></div>
          </div>

          {/* Shine */}
          <div className="absolute w-32 h-32 rounded-full overflow-hidden">
            <div className="lux-shine-bar"></div>
          </div>

          {/* Logo */}
          <div className="lux-float relative z-20">
            <img
              src="/images/logo.png"
              alt="logo"
              className="h-24 object-contain drop-shadow-[0_0_25px_#4a6cf7]"
            />
          </div>
        </div>

        <h1 className="lux-serif lux-title-shimmer font-bold text-4xl sm:text-5xl md:text-6xl pt-8 mb-5 tracking-tight text-center">
          Building Your Business...
        </h1>

        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/6 px-5 py-2 backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-300 opacity-70"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-300"></span>
          </span>
          <p className="text-sm text-gray-200 tracking-wide">
            {modules[activeStep]?.text}...
          </p>
        </div>

        <div className="mt-4">
          <CircularProgress percentage={counter} />
        </div>

        {visibleError && (
          <p className="mt-4 max-w-xl rounded-xl border border-red-300/20 bg-red-500/10 px-4 py-2 text-center text-red-200">
            {visibleError}
          </p>
        )}

        <div className="flex items-center justify-center gap-4 mt-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="lux-dot h-2.5 w-2.5 rounded-full bg-indigo-400"
              style={{
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>

        <div className="mt-10 flex gap-2 justify-center items-center">
          <Clock className="text-indigo-400 size-5" />
          <span className="text-gray-400">This usually takes 2-3 minutes</span>
        </div>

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