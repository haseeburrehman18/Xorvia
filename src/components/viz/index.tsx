"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ComponentType, ReactNode } from "react";

type IconType = ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>;

/** Chart colours follow the active theme's accessible chart tokens. */
export const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--status-danger)", "var(--text-secondary)"];

const noopSubscribe = () => () => {};
function useReducedMotion() {
  return useSyncExternalStore(
    noopSubscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const DEFAULT_VIEW = { threshold: 0.25 };
const EARLY_VIEW = { threshold: 0.1 };

/** True once the element has scrolled into view (and stays true). */
export function useInView<T extends HTMLElement = HTMLDivElement>(options: IntersectionObserverInit = DEFAULT_VIEW) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    }, options);
    observer.observe(node);
    return () => observer.disconnect();
  }, [seen, options]);
  return [ref, seen] as const;
}

/** Counts up to `value` when scrolled into view. `format` renders the number. */
export function CountUp({
  value,
  format = (n: number) => Math.round(n).toLocaleString(),
  duration = 1100,
}: {
  value: number | string;
  format?: (n: number) => string;
  duration?: number;
}) {
  const target = Number(value);
  const reduced = useReducedMotion();
  const [ref, seen] = useInView<HTMLSpanElement>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!seen || !Number.isFinite(target) || reduced) return undefined;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [seen, target, duration, reduced]);

  if (!Number.isFinite(target)) return <span>—</span>;
  return <span ref={ref}>{format(reduced || !seen ? (reduced ? target : 0) : current)}</span>;
}

/** Fades and lifts its children in as they mount. `index` staggers siblings. */
export function Reveal({
  children,
  index = 0,
  className = "",
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  return (
    <div
      className={`animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-500 ${className}`}
      style={{ animationDelay: `${Math.min(index, 10) * 70}ms` }}
    >
      {children}
    </div>
  );
}

/** Dark gradient banner that opens each insight page. */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  actions,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#090a0f] via-[#111827] to-[#3d5ee8] p-6 text-white shadow-xl shadow-indigo-900/20 sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#9d6cff]/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 size-72 rounded-full bg-[#4a6cf7]/30 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage: "radial-gradient(ellipse at 80% 0%, black, transparent 70%)",
        }}
      />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">{eyebrow}</p>
          )}
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-sm text-indigo-100/85 sm:text-base">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
      {children && <div className="relative mt-6">{children}</div>}
    </section>
  );
}

/** Frosted tile used on top of PageHero. */
export function HeroStat({
  label,
  value,
  hint,
  icon: Icon,
  valueClassName = "text-2xl font-extrabold tracking-tight sm:text-3xl",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: IconType;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur-md transition-colors hover:bg-white/12">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">{label}</p>
        {Icon && <Icon size={16} className="text-indigo-300" aria-hidden />}
      </div>
      <p className={`mt-2 ${valueClassName}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-indigo-200/90">{hint}</p>}
    </div>
  );
}

/** White card with a title row, used for each chart or list section. */
export function SectionCard({
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className = "",
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: IconType;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-white shadow-md shadow-indigo-500/25">
              <Icon size={18} aria-hidden />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-gray-900">{title}</h2>
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className="flex-1">{children}</div>
    </section>
  );
}

/** Animated horizontal bar. `value` and `max` are numbers; colour defaults to the brand gradient. */
export function Meter({
  value,
  max = 100,
  color,
  height = "h-2",
  label,
  trackClass = "bg-gray-100",
}: {
  value: number;
  max?: number;
  color?: string;
  height?: string;
  label?: string;
  trackClass?: string;
}) {
  const [ref, seen] = useInView(EARLY_VIEW);
  const reduced = useReducedMotion();
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      ref={ref}
      className={`w-full overflow-hidden rounded-full ${trackClass} ${height}`}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: seen || reduced ? `${pct}%` : "0%",
          background: color || "var(--brand-gradient)",
          transition: reduced ? "none" : "width 900ms cubic-bezier(0.16,1,0.3,1)",
        }}
      />
    </div>
  );
}

/** Circular score / progress ring with a centre label. */
export function ScoreRing({
  value,
  max = 100,
  size = 160,
  stroke = 14,
  label,
  sublabel,
  color = "var(--brand)",
  track = "var(--surface-track)",
  textClass = "text-gray-900",
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  label: ReactNode;
  sublabel?: ReactNode;
  color?: string;
  track?: string;
  textClass?: string;
}) {
  const [ref, seen] = useInView(EARLY_VIEW);
  const reduced = useReducedMotion();
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const gradientId = `ring-${size}-${stroke}-${color.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div ref={ref} className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor="var(--chart-2)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={seen || reduced ? circumference * (1 - pct) : circumference}
          style={{ transition: reduced ? "none" : "stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <div className={`absolute inset-0 flex flex-col items-center justify-center text-center ${textClass}`}>
        <span className="text-3xl font-extrabold leading-none tracking-tight">{label}</span>
        {sublabel && <span className="mt-1 text-xs font-medium opacity-70">{sublabel}</span>}
      </div>
    </div>
  );
}

/** Small coloured pill. `tone` is one of: indigo, green, amber, red, slate, violet. */
const TONES: Record<string, string> = {
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
};
export function Chip({
  tone = "slate",
  children,
  className = "",
}: {
  tone?: keyof typeof TONES;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${TONES[tone] ?? TONES.slate} ${className}`}>
      {children}
    </span>
  );
}

export const LEVEL_TONE: Record<string, keyof typeof TONES> = { High: "red", Medium: "amber", Low: "green" };

/** Recharts tooltip body with a heading and one line per series. */
type TooltipEntry = { dataKey?: string | number; name?: string | number; value?: number | string; color?: string; payload?: { fill?: string } };
export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  valueFormatter,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  // Recharts hands over loosely typed values, so callers narrow them themselves.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  labelFormatter?: (label: any) => ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  valueFormatter?: (value: any, entry: TooltipEntry) => ReactNode;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm shadow-xl">
      <p className="mb-1 font-semibold text-gray-900">{labelFormatter ? labelFormatter(label) : label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey ?? entry.name} className="flex items-center gap-2 text-gray-600">
          <span className="size-2.5 rounded-full" style={{ background: entry.color || entry.payload?.fill }} />
          <span>{entry.name}</span>
          <span className="ml-auto pl-3 font-semibold text-gray-900">
            {valueFormatter ? valueFormatter(entry.value, entry) : entry.value}
          </span>
        </p>
      ))}
    </div>
  );
}

/** Small empty-state block for sections without data yet. */
export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
      {children}
    </p>
  );
}

/** Parses "1,200", "$12.5k", "45%" and similar into a number, or null if it is not numeric. */
export function parseMetric(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const match = value.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  if (!match || match.index === undefined) return null;
  let number = Number(match[0]);
  const suffix = value.slice(match.index + match[0].length).trim().toLowerCase();
  if (suffix.startsWith("k")) number *= 1_000;
  else if (suffix.startsWith("m")) number *= 1_000_000;
  else if (suffix.startsWith("b")) number *= 1_000_000_000;
  return number;
}
