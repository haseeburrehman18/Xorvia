"use client";
import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  ListChecks,
  PartyPopper,
  Rocket,
  Target,
  User,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { StartupGate } from "../../../components/StartupProvider";
import { api } from "../../../lib/api";
import { apiMessage } from "../../../lib/format";
import { toast } from "sonner";
import {
  Chip,
  CountUp,
  EmptyNote,
  HeroStat,
  Meter,
  PageHero,
  Reveal,
  ScoreRing,
  SectionCard,
} from "../../../components/viz";

function formatLaunchDate(value) {
  if (!value) return "—";
  const [year, month, day] = String(value).slice(0, 10).split("-");
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

function LaunchPlanPage({ startup }) {
  const [plan, setPlan] = useState(startup.launchPlan || null);
  const [source, setSource] = useState(startup.launchPlan);
  const [pendingId, setPendingId] = useState("");

  // Adopt a refreshed plan from the workspace without an effect.
  if (source !== startup.launchPlan) {
    setSource(startup.launchPlan);
    setPlan(startup.launchPlan || null);
  }

  const checklist = useMemo(() => plan?.checklist || [], [plan]);
  const completed = checklist.filter((item) => item.completed).length;
  const percent = checklist.length ? Math.round((completed / checklist.length) * 100) : 0;
  const groups = useMemo(() => {
    const map = new Map();
    for (const item of checklist) {
      const key = item.category || "General";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return [...map.entries()].map(([category, items]) => ({
      category,
      items,
      done: items.filter((entry) => entry.completed).length,
    }));
  }, [checklist]);

  async function toggleItem(item) {
    if (!item?.id || pendingId) return;
    setPendingId(item.id);
    setPlan((current) =>
      current
        ? {
            ...current,
            checklist: current.checklist.map((entry) =>
              entry.id === item.id ? { ...entry, completed: !entry.completed } : entry,
            ),
          }
        : current,
    );
    try {
      const response = await api.patch(`/startups/${startup.id}/launch-plan/checklist/${item.id}/toggle`);
      setPlan(response.data);
    } catch (error) {
      setPlan(startup.launchPlan || null);
      toast.error(apiMessage(error, "Could not update the checklist"));
    } finally {
      setPendingId("");
    }
  }

  if (!plan) {
    return (
      <div className="p-4 sm:p-6">
        <EmptyNote>The launch plan will appear after it is generated.</EmptyNote>
      </div>
    );
  }

  const days = Number(plan.daysUntilLaunch);
  const schedule = plan.daySchedule || [];
  const roadmap = plan.roadmap || [];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <Reveal>
        <PageHero eyebrow="Launch plan" title="Your launch, scheduled">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">Recommended launch date</p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{formatLaunchDate(plan.recommendedDate)}</p>
              {plan.rationale && <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100/85">{plan.rationale}</p>}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <HeroStat icon={Clock3} label="Days to launch" value={Number.isFinite(days) ? <CountUp value={Math.max(0, days)} /> : "—"} hint="Counting from today" />
                <HeroStat icon={ListChecks} label="Checklist" value={<><CountUp value={completed} />/{checklist.length}</>} hint={`${percent}% complete`} />
                <HeroStat icon={CalendarCheck} label="Launch-day tasks" value={<CountUp value={schedule.length} />} hint={`${roadmap.length} week roadmap after`} />
              </div>
            </div>
            <div className="hidden justify-self-center lg:block">
              <ScoreRing
                value={percent}
                size={176}
                stroke={14}
                color="var(--chart-1)"
                track="var(--surface-track-hero)"
                textClass="text-white"
                label={`${percent}%`}
                sublabel="launch ready"
              />
            </div>
          </div>
        </PageHero>
      </Reveal>

      {percent === 100 && checklist.length > 0 && (
        <Reveal>
          <div className="flex items-center gap-4 rounded-3xl border border-emerald-200 bg-linear-to-r from-emerald-50 to-teal-50 p-5 text-emerald-900" role="status">
            <PartyPopper size={28} className="shrink-0 text-emerald-600" aria-hidden />
            <p className="font-semibold">Every pre-launch task is done. You are ready to go live.</p>
          </div>
        </Reveal>
      )}

      <Reveal index={1}>
        <SectionCard
          title="Pre-launch checklist"
          subtitle={`${completed} of ${checklist.length} completed`}
          icon={ListChecks}
          action={<div className="w-40"><Meter value={percent} height="h-2.5" label="Checklist progress" /></div>}
        >
          <div className="grid gap-5 lg:grid-cols-2">
            {groups.map((group) => (
              <section key={group.category} className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <header className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-bold text-gray-900">{group.category}</h3>
                  <Chip tone={group.done === group.items.length ? "green" : "slate"}>{group.done}/{group.items.length}</Chip>
                </header>
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <label
                        htmlFor={item.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-white px-3.5 py-3 transition-all duration-200 hover:border-indigo-300 hover:shadow-sm ${
                          item.completed ? "border-emerald-200" : "border-gray-200"
                        }`}
                      >
                        <Checkbox
                          id={item.id}
                          checked={item.completed}
                          onCheckedChange={() => toggleItem(item)}
                          disabled={pendingId === item.id}
                          className="mt-0.5 size-5 rounded-md"
                        />
                        <span className={`text-sm font-medium leading-6 transition-colors ${item.completed ? "text-gray-400 line-through" : "text-gray-800"}`}>
                          {item.task}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {!groups.length && <EmptyNote>No checklist items yet.</EmptyNote>}
          </div>
        </SectionCard>
      </Reveal>

      <div className="grid gap-6 xl:grid-cols-2">
        <Reveal index={2}>
          <SectionCard title="Launch day schedule" subtitle="Hour by hour, with owners" icon={Rocket} className="h-full">
            {schedule.length ? (
              <ol className="relative ml-2 space-y-5 border-l-2 border-dashed border-indigo-200 pl-7">
                {schedule.map((item, index) => (
                  <li key={`${item.time}-${index}`} className="relative">
                    <span className="absolute -left-[2.45rem] top-1.5 flex size-5 items-center justify-center rounded-full bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] ring-4 ring-white">
                      <span className="size-1.5 rounded-full bg-white" />
                    </span>
                    <Chip tone="indigo" className="font-mono">{item.time}</Chip>
                    <div className="mt-2 rounded-2xl border border-gray-100 bg-gray-50 p-4 transition-colors hover:bg-white hover:shadow-sm">
                      <p className="font-semibold text-gray-900">{item.task}</p>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-gray-500"><User size={14} aria-hidden /> {item.owner}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyNote>No schedule yet.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>

        <Reveal index={3}>
          <SectionCard title="First 30-day roadmap" subtitle="Goals and the numbers that prove them" icon={Target} className="h-full">
            {roadmap.length ? (
              <ol className="space-y-4">
                {roadmap.map((week) => (
                  <li key={week.week} className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl bg-linear-to-br from-[#0db7be] to-[#4a6cf7] leading-none text-white shadow-md">
                        <span className="text-[9px] font-bold uppercase tracking-wider opacity-80">Week</span>
                        <span className="text-lg font-extrabold">{week.week}</span>
                      </span>
                      <h3 className="font-bold text-gray-900">{week.title}</h3>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Goals</p>
                        <ul className="space-y-2">
                          {(week.goals || []).map((goal) => (
                            <li key={goal} className="flex items-start gap-2 text-sm text-gray-600">
                              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-indigo-500" aria-hidden /> {goal}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Success metrics</p>
                        <ul className="space-y-2">
                          {(week.successMetrics || []).map((metric) => (
                            <li key={metric} className="flex items-start gap-2 text-sm text-gray-600">
                              <BarChart3 size={16} className="mt-0.5 shrink-0 text-[#0db7be]" aria-hidden /> {metric}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyNote>No roadmap yet.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup }) => <LaunchPlanPage startup={startup} />}
    </StartupGate>
  );
}
