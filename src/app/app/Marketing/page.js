"use client";

import React from "react";
import Marketingchannels from "../../../components/marketingchannels";
import { RiDownloadLine } from "react-icons/ri";
import Marketingcontentcalender from "../../../components/marketingcontentcalender";
import Monthlymarketingbudget from "../../../components/monthlymarketingbudget";
import { PiGoogleChromeLogo, PiInstagramLogoBold } from "react-icons/pi";
import { BsGoogle } from "react-icons/bs";
import { FaTiktok } from "react-icons/fa";
import { GrFacebookOption } from "react-icons/gr";
import { MdOutlineContentPasteSearch, MdOutlineMail } from "react-icons/md";
import { TbSpeakerphone } from "react-icons/tb";
import { StartupGate } from "../../../components/StartupProvider";
import { downloadText } from "../../../lib/clientActions";
import { toast } from "sonner";

const channelStyles = [
  { test: /insta/i, icon: <PiInstagramLogoBold />, color: "from-[#ff5bfc]" },
  { test: /google/i, icon: <BsGoogle />, color: "from-blue-400" },
  { test: /tiktok/i, icon: <FaTiktok />, color: "from-purple-500" },
  { test: /facebook/i, icon: <GrFacebookOption />, color: "from-blue-400" },
  { test: /email/i, icon: <MdOutlineMail />, color: "from-green-500" },
  { test: /content|seo|blog|search/i, icon: <MdOutlineContentPasteSearch />, color: "from-orange-500" },
  { test: /web|site/i, icon: <PiGoogleChromeLogo />, color: "from-purple-500" },
];

const fallback = [
  { icon: <TbSpeakerphone />, color: "from-[#4a6cf7]" },
  { icon: <PiInstagramLogoBold />, color: "from-[#ff5bfc]" },
  { icon: <BsGoogle />, color: "from-blue-400" },
];

function channelStyle(name, index) {
  const match = channelStyles.find((item) => item.test.test(name || ""));
  return match || fallback[index % fallback.length];
}

function MarketingPage({ plan }) {
  const channels = plan?.channels || [];
  const calendar = plan?.calendar || [];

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

  return (
    <div className="p-5 min-h-screen">
      <div className="my-3 p-4 rounded-2xl bg-white">
        <h1 className="font-bold mb-4 ">Recommended Marketing Channels</h1>
        {channels.length === 0 && (
          <p className="text-sm text-gray-500">
            Marketing channels will appear after this plan is generated.
          </p>
        )}
        <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {channels.map((channel, index) => {
            const style = channelStyle(channel.name, index);
            return (
              <Marketingchannels
                key={`${channel.name}-${index}`}
                budget={channel.budget}
                desc={channel.description}
                icon={style.icon}
                priority={channel.priority}
                roi={channel.roi}
                title={channel.name}
                color={style.color}
              />
            );
          })}
        </div>
      </div>
      <div className="p-4 rounded-2xl bg-white mt-4">
        <div className="flex justify-between items-center mb-3">
          <h1 className="font-bold">30-Day Content Calender</h1>
          <button type="button" onClick={exportCalendar} className="flex items-center rounded-lg gap-2 bg-[#F3F4F6] py-2 px-3">
            <p>
              <RiDownloadLine />
            </p>
            <p className="text-nowrap">Export Calender</p>
          </button>
        </div>
        <div className="">
          <div>
            <Marketingcontentcalender items={calendar} />
          </div>
        </div>
      </div>
      <div>
        <Monthlymarketingbudget
          items={plan?.monthlyBudget || []}
          total={plan?.totalBudget}
        />
      </div>
    </div>
  );
}

function page() {
  return (
    <StartupGate>
      {({ startup }) => <MarketingPage plan={startup.marketingPlan} />}
    </StartupGate>
  );
}

export default page;
