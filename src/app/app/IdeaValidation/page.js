"use client";
import React, { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  BadgeCheck,
  FileDown,
  Globe2,
  Percent,
  Swords,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { StartupGate } from "../../../components/StartupProvider";
import { downloadValidationPdf } from "../../../lib/pdf/download";
import {
  ChartTooltip,
  Chip,
  CountUp,
  EmptyNote,
  HeroStat,
  LEVEL_TONE,
  Meter,
  PageHero,
  PALETTE,
  Reveal,
  ScoreRing,
  SectionCard,
} from "../../../components/viz";

const BANDS = [
  { min: 0, label: "High risk", tone: "danger", color: "var(--chart-danger)" },
  { min: 40, label: "Needs work", tone: "warning", color: "var(--chart-warning)" },
  { min: 55, label: "Promising", tone: "info", color: "var(--chart-1)" },
  { min: 75, label: "Strong", tone: "success", color: "var(--chart-success)" },
];

function bandFor(score) {
  return [...BANDS].reverse().find((band) => score >= band.min) || BANDS[0];
}

function initials(name) {
  return (name || "?").split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}

function IdeaValidationPage({ validation, startupName }) {
  const report = validation || {};
  const personas = useMemo(() => report.personas || [], [report.personas]);
  const competitors = useMemo(() => [...(report.competitors || [])].sort((a, b) => b.marketShare - a.marketShare), [report.competitors]);
  const [exporting, setExporting] = useState(false);

  const hasScore = report.score != null;
  const score = Number(report.score) || 0;
  const band = bandFor(score);
  const claimed = competitors.reduce((sum, item) => sum + (Number(item.marketShare) || 0), 0);
  const open = Math.max(0, 100 - claimed);
  const shareData = [
    ...competitors.map((item) => ({ name: item.name, value: Number(item.marketShare) || 0 })),
    ...(open > 0 ? [{ name: "Open opportunity", value: Math.round(open * 10) / 10 }] : []),
  ];

  async function exportPdf() {
    if (!hasScore) {
      toast.error("The validation report is not ready yet");
      return;
    }
    setExporting(true);
    try {
      await downloadValidationPdf({ report, startupName });
    } catch {
      toast.error("Could not create the PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <Reveal>
        <PageHero
          eyebrow="Idea validation"
          title={report.verdictLabel || "Validation is still being prepared"}
          subtitle={hasScore ? `${startupName} scored ${score} out of 100. Here is what sits behind the number.` : undefined}
          actions={
            <button type="button" onClick={exportPdf} disabled={exporting || !hasScore} className="xb xb--primary">
              {exporting ? <span className="xb-spinner" aria-hidden /> : <FileDown size={17} aria-hidden />}
              {exporting ? "Preparing PDF…" : "Download PDF report"}
            </button>
          }
        >
          <div className="grid items-center gap-6 lg:grid-cols-[auto_1fr]">
            <div className="justify-self-center">
              <ScoreRing
                value={score}
                size={188}
                stroke={15}
                color="var(--brand-foreground)"
                track="rgba(255,255,255,0.14)"
                textClass="text-white"
                label={hasScore ? <CountUp value={score} /> : "—"}
                sublabel={`Grade ${report.grade || "—"}`}
              />
            </div>
            <div>
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-indigo-200">
                  <span>Score scale</span>
                  <span className={`score-band score-band-${band.tone} rounded-full px-2.5 py-0.5 text-white`} style={{ background: band.color }}>{band.label}</span>
                </div>
                <div className="relative h-3 overflow-hidden rounded-full bg-white/15">
                  <div className="absolute inset-y-0 left-0 flex w-full">
                    {BANDS.map((entry, index) => {
                      const next = BANDS[index + 1]?.min ?? 100;
                      return <div key={entry.label} style={{ width: `${next - entry.min}%`, background: entry.color, opacity: 0.55 }} />;
                    })}
                  </div>
                  {hasScore && <span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-[#111827] shadow-lg" style={{ left: `${Math.min(97, Math.max(3, score))}%` }} />}
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-indigo-200/80">
                  {BANDS.map((entry) => <span key={entry.label}>{entry.min}</span>)}
                  <span>100</span>
                </div>
              </div>
              <div className="grid items-stretch gap-3 sm:grid-cols-3">
                <HeroStat icon={Globe2} label="Total market" value={report.marketSize || "—"} hint="Overall demand pool" />
                <HeroStat icon={TrendingUp} label="Annual growth" value={report.growthRate == null ? "—" : <CountUp value={report.growthRate} format={(n) => `${n.toFixed(n % 1 ? 1 : 0)}%`} />} hint="Year-on-year" />
                <HeroStat icon={Users} label="Target customers" value={report.targetCustomers || "—"} valueClassName="text-sm font-semibold leading-snug sm:text-base" />
              </div>
            </div>
          </div>
        </PageHero>
      </Reveal>

      <div className="grid gap-6 xl:grid-cols-3">
        <Reveal index={1}>
          <SectionCard title="Market share" subtitle="Who holds the market today" icon={Percent} className="h-full">
            {shareData.length ? (
              <>
                <div className="relative mx-auto h-56 w-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={shareData} dataKey="value" nameKey="name" innerRadius={68} outerRadius={100} paddingAngle={3} cornerRadius={6} stroke="none">
                        {shareData.map((entry, index) => (
                          <Cell key={entry.name} fill={entry.name === "Open opportunity" ? "#cbd5e1" : PALETTE[index % PALETTE.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip valueFormatter={(value) => `${value}%`} />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-extrabold text-gray-900">{Math.round(open)}%</span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">still open</span>
                  </div>
                </div>
                <ul className="mt-5 space-y-2.5">
                  {shareData.map((entry, index) => (
                    <li key={entry.name} className="flex items-center gap-3 text-sm">
                      <span className="size-3 shrink-0 rounded-full" style={{ background: entry.name === "Open opportunity" ? "#cbd5e1" : PALETTE[index % PALETTE.length] }} />
                      <span className="min-w-0 flex-1 truncate text-gray-600">{entry.name}</span>
                      <span className="font-bold text-gray-900">{entry.value}%</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 rounded-2xl bg-gray-50 p-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">Threat level</p>
                  <div className="flex flex-wrap gap-2">
                    {["High", "Medium", "Low"].map((level) => (
                      <Chip key={level} tone={LEVEL_TONE[level]}>
                        {competitors.filter((item) => item.threatLevel === level).length} {level.toLowerCase()}
                      </Chip>
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {open >= 40
                      ? `About ${Math.round(open)}% of the market is not held by a named competitor, which leaves room for a focused entrant.`
                      : `Named competitors hold about ${Math.round(claimed)}% of the market, so differentiation matters from day one.`}
                  </p>
                </div>
              </>
            ) : (
              <EmptyNote>Competitor data will appear after validation finishes.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>

        <Reveal index={2} className="xl:col-span-2">
          <SectionCard title="Competitor analysis" subtitle="Strengths to respect, gaps to exploit" icon={Swords} className="h-full">
            {competitors.length ? (
              <div className="space-y-4">
                {competitors.map((item, index) => (
                  <article key={item.id || item.name} className="rounded-2xl border border-gray-100 bg-gray-50 p-5 transition-all duration-300 hover:border-indigo-200 hover:bg-white hover:shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="flex items-center gap-2.5 font-bold text-gray-900">
                        <span className="size-3 rounded-full" style={{ background: PALETTE[index % PALETTE.length] }} />
                        {item.name}
                      </h3>
                      <Chip tone={LEVEL_TONE[item.threatLevel] || "slate"}>{item.threatLevel} threat</Chip>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <span className="w-24 shrink-0 text-xs font-semibold uppercase tracking-wider text-gray-400">Market share</span>
                      <div className="flex-1"><Meter value={Number(item.marketShare) || 0} max={Math.max(...competitors.map((c) => Number(c.marketShare) || 0), 1)} color={PALETTE[index % PALETTE.length]} label={`${item.name} market share`} /></div>
                      <span className="w-10 text-right text-sm font-bold text-gray-900">{item.marketShare}%</span>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <p className="rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-900"><strong className="block text-xs font-bold uppercase tracking-wider text-emerald-700">Strengths</strong>{item.strengths}</p>
                      <p className="rounded-xl bg-rose-50 p-3 text-sm leading-6 text-rose-900"><strong className="block text-xs font-bold uppercase tracking-wider text-rose-700">Weaknesses</strong>{item.weaknesses}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyNote>No competitors yet for this startup.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>
      </div>

      <Reveal index={3}>
        <SectionCard title="Target customer personas" subtitle="The people most likely to buy first" icon={UserRound}>
          {personas.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {personas.map((persona, index) => (
                <article key={persona.id || persona.name} className="flex flex-col rounded-2xl border border-gray-100 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-lg">
                  <div className="flex items-center gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white shadow-md" style={{ background: `linear-gradient(135deg, ${PALETTE[index % PALETTE.length]}, #9d6cff)` }}>
                      {initials(persona.name)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-bold leading-snug text-gray-900">{persona.name}</h3>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <Chip tone="indigo">Age {persona.ageRange}</Chip>
                        <Chip tone="green">{persona.incomeRange}</Chip>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(persona.traits || []).map((trait) => <Chip key={trait} tone="violet">{trait}</Chip>)}
                  </div>
                  <p className="mt-4 flex flex-1 gap-2.5 rounded-xl border border-amber-100 bg-amber-50 p-3.5 text-sm leading-6 text-amber-900">
                    <BadgeCheck size={17} className="mt-1 shrink-0 text-amber-600" aria-hidden />
                    <span><strong className="font-semibold">Pain point:</strong> {persona.painPoint}</span>
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyNote>Personas will appear after idea validation finishes.</EmptyNote>
          )}
        </SectionCard>
      </Reveal>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ validation, startup }) => <IdeaValidationPage validation={validation} startupName={startup.name} />}
    </StartupGate>
  );
}
