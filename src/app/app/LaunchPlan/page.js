"use client";
import React, { useEffect, useState } from "react";
import { GrCalendar } from "react-icons/gr";
import { LuClock3 } from "react-icons/lu";
import { RiRocketLine } from "react-icons/ri";
import { Checkbox } from "@/components/ui/checkbox";
import Roadmapweeks from "../../../components/roadmapweeks";
import { StartupGate } from "../../../components/StartupProvider";
import { api } from "../../../lib/api";
import { apiMessage } from "../../../lib/format";
import { toast } from "sonner";

function formatLaunchDate(value) {
  if (!value) return "—";
  const [year, month, day] = String(value).slice(0, 10).split("-");
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function LaunchPlanPage({ startup }) {
  const [plan, setPlan] = useState(startup.launchPlan || null);
  const [pendingId, setPendingId] = useState("");

  useEffect(() => {
    setPlan(startup.launchPlan || null);
  }, [startup.launchPlan]);

  const checklist = plan?.checklist || [];
  const completed = checklist.filter((item) => item.completed).length;

  async function toggleItem(item) {
    if (!item?.id || pendingId) return;
    setPendingId(item.id);
    setPlan((current) =>
      current
        ? {
            ...current,
            checklist: current.checklist.map((entry) =>
              entry.id === item.id
                ? { ...entry, completed: !entry.completed }
                : entry,
            ),
          }
        : current,
    );
    try {
      const response = await api.patch(
        `/startups/${startup.id}/launch-plan/checklist/${item.id}/toggle`,
      );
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
      <div className="p-5 bg-gray-100 min-h-screen">
        <div className="p-5 border-3 border-[#dbe4ff] rounded-2xl bg-[#eef2ff]">
          <h1 className="text-2xl font-bold">Launch Date</h1>
          <p className="text-gray-500 text-[13px] pb-3 my-2">
            The launch plan will appear after it is generated.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 bg-gray-100 min-h-screen">
      <div className="">
        <div className="p-5 border-3 border-[#dbe4ff] rounded-2xl bg-[#eef2ff] flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Launch Date</h1>
            <p className="text-gray-500 text-[13px] pb-3 my-2">
              Recommended launch window based on market analysis
            </p>
            <div className="flex gap-4">
              <div className="rounded-lg shadow-md bg-white px-6 py-3">
                <p className="text-2xl font-bold text-[#16988C]">
                  {formatLaunchDate(plan.recommendedDate)}
                </p>
                <p className="my-1 text-[13px] font-semibold text-gray-500">
                  {plan.rationale}
                </p>
              </div>
              <div className="mt-4">
                <div className="flex gap-3 items-center">
                  <p className="text-[#4FA999]">
                    <LuClock3 />
                  </p>
                  <p className="text-sm font-semibold text-gray-500">
                    {plan.daysUntilLaunch} days until launch
                  </p>
                </div>
                <div className="flex gap-3 items-center">
                  <p className="text-[#4FA999]">
                    <GrCalendar />
                  </p>
                  <p className="text-sm font-semibold text-gray-500">
                    {plan.rationale}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="flex flex-col justify-center items-center rounded-full h-25 w-25 bg-white shadow-lg">
              <div className="text-3xl text-[#4a6cf7] font-bold text-[42px]">
                <RiRocketLine />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="p-5 my-5 rounded-2xl bg-white">
        <div className="flex justify-between items-center">
          <h1 className="font-bold">Pre-Launch Checklist</h1>
          <div className="flex  gap-2">
            <p className="text-[#16988C] font-bold text-sm">{completed}</p>
            <p className="text-gray-500 font-semibold text-sm">
              / {checklist.length} Completed
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-0.5">
          {checklist.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border flex items-center justify-between p-2.5 my-2 "
            >
              <div className="flex gap-3 items-center">
                <Checkbox
                  id={item.id}
                  checked={item.completed}
                  onCheckedChange={() => toggleItem(item)}
                  className="shadow-sm border text-2xl"
                />
                <label
                  htmlFor={item.id}
                  className="text-[14px] font-semibold cursor-pointer"
                >
                  {item.task}
                </label>
              </div>
              <div className="rounded-md py-1 px-2 bg-[#F3F4F6] text-gray-500 text-sm">
                {item.category}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-white p-4">
        <h1 className="font-bold">Launch Day Schedule</h1>
        {(plan.daySchedule || []).map((item, index) => (
          <div
            className="flex  items-center justify-start gap-4"
            key={`${item.time}-${index}`}
          >
            <div className="flex items-center justify-center ">
              <div className="whitespace-nowrap rounded-lg py-1 px-2 bg-[#eef2ff] text-[#177D82] font-semibold mt-6 mb-14">
                {item.time}
              </div>
            </div>
            <div className="flex justify-center items-center w-full">
              <div className="rounded-2xl w-full bg-[#F9FAFB] p-3 font-semibold mt-6 mb-3">
                <div>
                  <h1 className="font-bold text-[#433d4b]">{item.task}</h1>
                  <p className="text-sm text-gray-500 my-1">
                    Owner: {item.owner}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 rounded-2xl bg-white mt-4">
        <h1 className="font-bold">First 30-Day Roadmap</h1>
        {(plan.roadmap || []).map((week) => (
          <div className="my-3" key={week.week}>
            <Roadmapweeks
              week={week.week}
              title={week.title}
              goals={week.goals || []}
              metrics={week.successMetrics || []}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function page() {
  return (
    <StartupGate>
      {({ startup }) => <LaunchPlanPage startup={startup} />}
    </StartupGate>
  );
}

export default page;
