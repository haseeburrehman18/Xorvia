"use client";

import Executivesummary from "../../../components/executivesummary";
import { RiDownloadLine, RiErrorWarningLine, RiLightbulbFlashLine } from "react-icons/ri";
import { HiCheck } from "react-icons/hi";
import { LuCircleDollarSign } from "react-icons/lu";
import { TbClockHour3 } from "react-icons/tb";
import Businessplancoststructure from "../../../components/businessplancoststructure";
import { StartupGate } from "../../../components/StartupProvider";
import { openPrintable } from "../../../lib/clientActions";
import { toast } from "sonner";

function BusinessPlanPage({ plan, name }) {
  const problems = plan?.problems || [];
  const solutions = plan?.solutions || [];
  const revenue = plan?.revenueModel || [];

  function downloadPdf() {
    if (!plan) {
      toast.error("Generate a business plan before downloading it");
      return;
    }
    openPrintable(`${name || "Startup"} business plan`, `
      <p>${plan.executiveSummary || ""}</p>
      <h2>Problem</h2>
      <ul>${problems.map((item) => `<li><strong>${item.title}</strong> — ${item.description || ""}</li>`).join("")}</ul>
      <h2>Solution</h2>
      <ul>${solutions.map((item) => `<li><strong>${item.title}</strong> — ${item.description || ""}</li>`).join("")}</ul>
      <h2>Market</h2>
      <p>TAM ${plan.tam || "—"}: ${plan.tamDescription || ""}</p>
      <p>SAM ${plan.sam || "—"}: ${plan.samDescription || ""}</p>
      <h2>Revenue</h2>
      <ul>${revenue.map((item) => `<li>${item.name}: ${item.percent}% ${item.note || ""}</li>`).join("")}</ul>
    `);
  }

  return (
    <div className="p-5 min-h-screen">
      <div className="flex items-center justify-end">
        <button type="button" onClick={downloadPdf} className="flex items-center gap-1.5 py-3 px-6 bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-white font-semibold rounded-xl border">
          <div className="font-bold text-md">
            <RiDownloadLine />
          </div>
          <p className="font-semibold text-nowrap">Download PDF</p>
        </button>
      </div>
      <Executivesummary summary={plan?.executiveSummary} />
      <div className="p-5 rounded-xl bg-white mt-4">
        <div className="flex gap-2">
          <div className="p-3 text-white rounded-xl bg-[#F55F29]">
            <RiErrorWarningLine />
          </div>
          <div className="text-2xl font-bold">Problem</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {problems.map((item) => (
            <div key={item.title} className="p-5 rounded-xl bg-[#F9FAFB]">
              <h1 className="py-3 font-bold text-[18px]">{item.title}</h1>
              <p className="text-[#747C8D] font-semibold text-sm">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="p-5 rounded-xl bg-white mt-4">
        <div className="flex gap-2">
          <div className="p-3 text-white rounded-xl bg-[#1FC26C]">
            <RiLightbulbFlashLine />
          </div>
          <div className="text-2xl font-bold">Solution</div>
        </div>
        <div className="grid grid-rows-4 gap-6 mt-4">
          {solutions.map((item) => (
            <div key={item.title} className="p-3 bg-[#F9FAFB] rounded-2xl flex">
              <div className="p-3">
                <p className="bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] h-9 p-2.5 rounded-md w-9 text-white text-md font-bold">
                  <HiCheck />
                </p>
              </div>
              <div className="mt-2">
                <h1 className="font-bold my-1">{item.title}</h1>
                <p className="text-gray-500 text-sm font-semibold">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="p-5 rounded-xl bg-white mt-4">
        <div className="flex gap-2">
          <div className="p-3 text-white rounded-xl bg-linear-to-br from-[#C94FCA] to-[#E249A6]">
            <TbClockHour3 />
          </div>
          <div className="text-2xl font-bold">Market Opportunity</div>
        </div>
        <div className="mt-4 grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          <div className="bg-[#eef2ff] rounded-2xl p-4 border border-[#c7d2fe]">
            <div className="my-2 font-bold">Total Addressable Market</div>
            <div className="text-[26px] font-bold text-[#4a6cf7]">{plan?.tam || "—"}</div>
            <div className="text-sm text-gray-500">{plan?.tamDescription}</div>
          </div>
          <div className="bg-[#FBF3FB] rounded-2xl p-4 border border-[#dbc9eb]">
            <div className="font-bold">Serviceable Market</div>
            <div className="my-2 text-[26px] font-bold text-[#9333EA]">{plan?.sam || "—"}</div>
            <div className="text-sm text-gray-500">{plan?.samDescription}</div>
          </div>
        </div>
      </div>
      <div className="p-5 rounded-xl bg-white mt-4">
        <div className="flex gap-2">
          <div className="p-3 text-white rounded-xl bg-linear-to-br from-[#378d75] to-[#07db20]">
            <LuCircleDollarSign />
          </div>
          <div className="text-2xl font-bold">Revenue Model</div>
        </div>
        <div className="mt-4 grid sm:grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4">
          {revenue.map((item) => (
            <div key={item.name} className="bg-[#F9FAFB] flex flex-col items-center rounded-2xl p-4">
              <div className="text-[26px] font-bold text-[#4a6cf7]">{item.percent}%</div>
              <div className="my-2 font-bold">{item.name}</div>
              <div className="text-sm text-gray-500">{item.note}</div>
            </div>
          ))}
        </div>
      </div>
      <Businessplancoststructure items={plan?.costStructure || []} />
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup }) => (
        <BusinessPlanPage plan={startup.businessPlan} name={startup.name} />
      )}
    </StartupGate>
  );
}
