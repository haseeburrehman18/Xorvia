"use client";
import React, { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  CalendarDays,
  Download,
  Megaphone,
  PieChart as PieIcon,
  Radio,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PiGoogleChromeLogo, PiInstagramLogoBold } from "react-icons/pi";
import { BsGoogle } from "react-icons/bs";
import { FaTiktok } from "react-icons/fa";
import { GrFacebookOption } from "react-icons/gr";
import { MdOutlineContentPasteSearch, MdOutlineMail } from "react-icons/md";
import { TbSpeakerphone } from "react-icons/tb";
import { StartupGate } from "../../../components/StartupProvider";
import { downloadText } from "../../../lib/clientActions";
import { compactCurrency, formatCurrency } from "../../../lib/format";
import { useCurrency } from "../../../lib/useCurrency";
import { toast } from "sonner";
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
  SectionCard,
} from "../../../components/viz";

const channelStyles = [
  { test: /insta/i, icon: <PiInstagramLogoBold />, gradient: "from-[#ff5bfc] to-[#9d6cff]" },
  { test: /google|ads|search engine|sem/i, icon: <BsGoogle />, gradient: "from-[#4a6cf7] to-[#0db7be]" },
  { test: /tiktok/i, icon: <FaTiktok />, gradient: "from-[#111827] to-[#9d6cff]" },
  { test: /facebook|meta/i, icon: <GrFacebookOption />, gradient: "from-[#2563eb] to-[#60a5fa]" },
  { test: /email|newsletter/i, icon: <MdOutlineMail />, gradient: "from-emerald-500 to-teal-400" },
  { test: /content|seo|blog/i, icon: <MdOutlineContentPasteSearch />, gradient: "from-orange-500 to-amber-400" },
  { test: /web|site/i, icon: <PiGoogleChromeLogo />, gradient: "from-[#9d6cff] to-[#4a6cf7]" },
];
const fallbackIcon = { icon: <TbSpeakerphone />, gradient: "from-[#4a6cf7] to-[#9d6cff]" };

function channelStyle(name) {
  return channelStyles.find((item) => item.test.test(name || "")) || fallbackIcon;
}

const STATUS_TONE = { Published: "indigo", Scheduled: "green", Draft: "amber" };

function MarketingPage({ plan }) {
  const currency = useCurrency();
  const channels = useMemo(() => plan?.channels || [], [plan]);
  const calendar = useMemo(() => [...(plan?.calendar || [])].sort((a, b) => a.day - b.day), [plan]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [platformFilter, setPlatformFilter] = useState("All");

  const totalBudget = plan?.totalBudget ?? channels.reduce((sum, channel) => sum + (Number(channel.budget) || 0), 0);
  const weightedRoi = totalBudget > 0
    ? channels.reduce((sum, channel) => sum + (Number(channel.budget) || 0) * (Number(channel.roi) || 0), 0) / totalBudget
    : 0;
  const maxRoi = Math.max(...channels.map((channel) => Number(channel.roi) || 0), 1);
  const projectedReturn = totalBudget * weightedRoi;
  const bestChannel = channels.reduce((best, channel) => (!best || Number(channel.roi) > Number(best.roi) ? channel : best), null);

  const platforms = useMemo(() => [...new Set(calendar.map((item) => item.platform))], [calendar]);
  const platformColor = (platform) => PALETTE[Math.max(0, platforms.indexOf(platform)) % PALETTE.length];
  const platformCounts = platforms.map((platform) => ({
    platform,
    count: calendar.filter((item) => item.platform === platform).length,
  }));
  const scheduled = calendar.filter((item) => item.status === "Scheduled").length;
  const byDay = new Map(calendar.map((item) => [item.day, item]));
  const days = Array.from({ length: 30 }, (_, index) => index + 1);
  const selected = selectedDay ? byDay.get(selectedDay) : null;
  const tableRows = platformFilter === "All" ? calendar : calendar.filter((item) => item.platform === platformFilter);

  function exportCalendar() {
    if (!calendar.length) {
      toast.error("Generate a marketing plan before exporting the calendar");
      return;
    }
    const rows = [
      "Day,Platform,Content Type,Topic,Status",
      ...calendar.map((item) =>
        [item.day, item.platform, item.contentType, item.topic, item.status]
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      ),
    ];
    downloadText("content-calendar.csv", rows.join("\n"), "text/csv;charset=utf-8");
    toast.success("Calendar downloaded");
  }

  if (!channels.length && !calendar.length) {
    return (
      <div className="p-4 sm:p-6">
        <EmptyNote>Your marketing plan will appear here once it has been generated.</EmptyNote>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6" data-currency={currency}>
      <Reveal>
        <PageHero
          eyebrow="Marketing strategy"
          title="Where to spend, what to post, what to expect"
          subtitle="A launch-ready channel mix with budgets, expected returns and a 30-day content plan."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <HeroStat icon={Wallet} label="Monthly budget" value={<CountUp value={totalBudget} format={(n) => formatCurrency(n, "USD", currency)} />} hint="Across all channels" />
            <HeroStat icon={Radio} label="Channels" value={<CountUp value={channels.length} />} hint={`${channels.filter((c) => c.priority === "High").length} high priority`} />
            <HeroStat icon={TrendingUp} label="Blended ROI" value={<CountUp value={weightedRoi} format={(n) => `${n.toFixed(1)}×`} />} hint={`≈ ${compactCurrency(projectedReturn, "USD", currency)} return per month`} />
            <HeroStat icon={CalendarDays} label="Posts planned" value={<CountUp value={calendar.length} />} hint={`${scheduled} scheduled · ${calendar.length - scheduled} drafts`} />
          </div>
        </PageHero>
      </Reveal>

      <div className="grid gap-6 xl:grid-cols-3">
        <Reveal index={1}>
          <SectionCard title="Budget split" subtitle="Share of the monthly budget" icon={PieIcon} className="h-full">
            {channels.length ? (
              <>
                <div className="relative mx-auto h-56 w-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={channels.map((channel) => ({ name: channel.name, value: Number(channel.budget) || 0 }))}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={68}
                        outerRadius={100}
                        paddingAngle={3}
                        cornerRadius={6}
                        stroke="none"
                      >
                        {channels.map((channel, index) => (
                          <Cell key={channel.name} fill={PALETTE[index % PALETTE.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip valueFormatter={(value) => formatCurrency(value, "USD", currency)} />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Per month</span>
                    <span className="text-xl font-extrabold text-gray-900">{compactCurrency(totalBudget, "USD", currency)}</span>
                  </div>
                </div>
                <ul className="mt-5 space-y-3">
                  {channels.map((channel, index) => (
                    <li key={channel.name} className="flex items-center gap-3 text-sm">
                      <span className="size-3 shrink-0 rounded-full" style={{ background: PALETTE[index % PALETTE.length] }} />
                      <span className="min-w-0 flex-1 truncate text-gray-600">{channel.name}</span>
                      <span className="shrink-0 font-bold text-gray-900">{formatCurrency(channel.budget, "USD", currency)}</span>
                    </li>
                  ))}
                </ul>
                {bestChannel && (
                  <div className="mt-6 rounded-2xl bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] p-5 text-white shadow-lg shadow-indigo-500/20">
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-100">Best performer</p>
                    <p className="mt-1 font-bold leading-snug">{bestChannel.name}</p>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold">{bestChannel.roi}×</span>
                      <span className="text-sm text-indigo-100">expected return on {formatCurrency(bestChannel.budget, "USD", currency)}</span>
                    </p>
                  </div>
                )}
              </>
            ) : (
              <EmptyNote>No budget yet.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>

        <Reveal index={2} className="xl:col-span-2">
          <SectionCard title="Recommended channels" subtitle="Ranked by priority, with the return you can expect" icon={Megaphone} className="h-full">
            {channels.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {channels.map((channel, index) => {
                  const style = channelStyle(channel.name);
                  return (
                    <article key={`${channel.name}-${index}`} className="group flex flex-col rounded-2xl border border-gray-100 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-lg">
                      <div className="flex items-center justify-between gap-3">
                        <span className={`flex size-11 items-center justify-center rounded-xl bg-linear-to-br text-xl text-white shadow-md transition-transform duration-300 group-hover:scale-110 ${style.gradient}`}>
                          {style.icon}
                        </span>
                        <Chip tone={LEVEL_TONE[channel.priority] || "slate"}>{channel.priority} priority</Chip>
                      </div>
                      <h3 className="mt-4 font-bold text-gray-900">{channel.name}</h3>
                      <p className="mt-1.5 flex-1 text-sm leading-6 text-gray-500">{channel.description}</p>
                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-gray-200 pt-4 text-sm">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Budget</p>
                          <p className="font-bold text-gray-900">{formatCurrency(channel.budget, "USD", currency)}<span className="text-xs font-medium text-gray-400">/mo</span></p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Expected ROI</p>
                          <p className="font-bold text-emerald-600">{channel.roi}×</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <Meter value={Number(channel.roi) || 0} max={maxRoi} height="h-1.5" label={`${channel.name} ROI`} />
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyNote>Marketing channels will appear after this plan is generated.</EmptyNote>
            )}
          </SectionCard>
        </Reveal>
      </div>

      <Reveal index={3}>
        <SectionCard
          title="30-day content calendar"
          subtitle="Tap a day to see what to publish"
          icon={CalendarDays}
          action={
            <button type="button" onClick={exportCalendar} className="xb xb--outline xb--sm">
              <Download size={15} aria-hidden /> Export CSV
            </button>
          }
        >
          {calendar.length ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-10" role="group" aria-label="Content calendar">
                  {days.map((day) => {
                    const item = byDay.get(day);
                    const active = selectedDay === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        disabled={!item}
                        onClick={() => setSelectedDay(active ? null : day)}
                        aria-pressed={active}
                        aria-label={item ? `Day ${day}: ${item.platform}, ${item.topic}` : `Day ${day}: nothing planned`}
                        className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-xs font-bold outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                          item
                            ? `cursor-pointer text-white shadow-sm hover:-translate-y-0.5 hover:shadow-md ${active ? "ring-2 ring-offset-2 ring-indigo-500" : ""}`
                            : "border-dashed border-gray-200 bg-gray-50 text-gray-300"
                        }`}
                        style={item ? { background: platformColor(item.platform), borderColor: "transparent" } : undefined}
                      >
                        <span className="text-[10px] font-semibold opacity-80">Day</span>
                        <span className="text-base leading-none">{day}</span>
                        {item?.status === "Draft" && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-white/90" title="Draft" />}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                  {platformCounts.map(({ platform, count }) => (
                    <span key={platform} className="inline-flex items-center gap-2">
                      <span className="size-3 rounded" style={{ background: platformColor(platform) }} />
                      {platform} <span className="font-semibold text-gray-700">{count}</span>
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-gray-400" /> Draft</span>
                </div>
              </div>

              <aside className="rounded-2xl border border-gray-100 bg-gray-50 p-5" aria-live="polite">
                {selected ? (
                  <div key={selected.day} className="animate-in fade-in slide-in-from-right-2 duration-300">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Day {selected.day}</p>
                      <Chip tone={STATUS_TONE[selected.status] || "slate"}>{selected.status}</Chip>
                    </div>
                    <h3 className="mt-3 text-lg font-bold leading-snug text-gray-900">{selected.topic}</h3>
                    <dl className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-gray-500">Platform</dt>
                        <dd className="flex items-center gap-2 font-semibold text-gray-900"><span className="size-2.5 rounded-full" style={{ background: platformColor(selected.platform) }} />{selected.platform}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-gray-500">Format</dt>
                        <dd className="font-semibold text-gray-900">{selected.contentType}</dd>
                      </div>
                    </dl>
                  </div>
                ) : (
                  <div className="flex h-full min-h-40 flex-col items-center justify-center text-center">
                    <Target size={26} className="text-indigo-400" aria-hidden />
                    <p className="mt-3 text-sm font-semibold text-gray-700">Pick a day</p>
                    <p className="mt-1 text-sm text-gray-500">Select a coloured day to see the topic, format and platform.</p>
                  </div>
                )}
              </aside>
            </div>
          ) : (
            <EmptyNote>Content calendar will appear after marketing is generated.</EmptyNote>
          )}

          {calendar.length > 0 && (
            <div className="mt-8">
              <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter by platform">
                {["All", ...platforms].map((platform) => (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => setPlatformFilter(platform)}
                    aria-pressed={platformFilter === platform}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      platformFilter === platform ? "bg-indigo-600 text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="min-w-[40rem] text-left text-sm" style={{ tableLayout: "auto" }}>
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-4 py-3">Day</th>
                      <th className="px-4 py-3">Platform</th>
                      <th className="px-4 py-3">Format</th>
                      <th className="px-4 py-3">Topic</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tableRows.map((item, index) => (
                      <tr key={`${item.day}-${item.platform}-${index}`} className="transition-colors hover:bg-indigo-50/40">
                        <td className="px-4 py-3 font-bold text-gray-900">Day {item.day}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-2 text-gray-700"><span className="size-2.5 rounded-full" style={{ background: platformColor(item.platform) }} />{item.platform}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{item.contentType}</td>
                        <td className="px-4 py-3 text-gray-600">{item.topic}</td>
                        <td className="px-4 py-3"><Chip tone={STATUS_TONE[item.status] || "slate"}>{item.status}</Chip></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </SectionCard>
      </Reveal>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup }) => <MarketingPage plan={startup.marketingPlan} />}
    </StartupGate>
  );
}
