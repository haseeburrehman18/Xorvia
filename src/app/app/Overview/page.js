"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Overviewcard from "../../../components/overviewcard";
import { RiDownloadLine, RiEditLine, RiTeamLine } from "react-icons/ri";
import { BiSolidFilePdf } from "react-icons/bi";
import { BsArrowRepeat } from "react-icons/bs";
import { TbSpeakerphone } from "react-icons/tb";
import { HiOutlineRocketLaunch } from "react-icons/hi2";
import { MdOutlineArrowForward, MdOutlineColorLens } from "react-icons/md";
import { FiCheck } from "react-icons/fi";
import { LuCircleDollarSign, LuPanelsTopLeft } from "react-icons/lu";
import { IoArrowUp } from "react-icons/io5";
import OverviewProgress from "../../../components/overviewProgress";
import { StartupGate } from "../../../components/StartupProvider";
import { industryLabel, money } from "../../../lib/format";
import { useCurrency } from "../../../lib/useCurrency";
import { openPrintable } from "../../../lib/clientActions";
import { generateStartup } from "../../../lib/actions/auth";

function percent(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function OverviewPage({ startup, user }) {
  const currency = useCurrency();
  const router = useRouter();
  const progress = startup.progress || {};
  const score = startup.validationReport?.score;
  const yearOne = startup.financials?.year1Revenue;
  const plan = startup.businessPlan;

  function exportPlan() {
    if (!plan) {
      toast.error("Generate a business plan before downloading it");
      router.push("/app/Businessplan");
      return;
    }
    const problems = (plan.problems || [])
      .map((item) => `<li><strong>${item.title}</strong> — ${item.description || ""}</li>`)
      .join("");
    const solutions = (plan.solutions || [])
      .map((item) => `<li><strong>${item.title}</strong> — ${item.description || ""}</li>`)
      .join("");
    openPrintable(`${startup.name} business plan`, `
      <p>${plan.executiveSummary || ""}</p>
      <h2>Problems</h2><ul>${problems}</ul>
      <h2>Solutions</h2><ul>${solutions}</ul>
      <h2>Market</h2>
      <p>TAM: ${plan.tam || "—"} ${plan.tamDescription || ""}</p>
      <p>SAM: ${plan.sam || "—"} ${plan.samDescription || ""}</p>
    `);
  }

  async function regenerate() {
    toast.message("Regenerating your startup outputs");
    const result = await generateStartup(startup.id);
    if (!result.success) {
      toast.error(result.message || "Could not regenerate");
      return;
    }
    router.push(`/processing/${startup.id}`);
  }

  return (
    <div className="min-w-0 p-4" data-currency={currency}>
      <div>
        <p className="font-bold text-3xl">
          Welcome back{user?.name ? `, ${user.name}` : ""}
        </p>
      </div>
      <div className="py-2 pb-5 text-sm text-gray-500">
        Here&apos;s your startup progress Overview.
      </div>
      <div className="grid grid-cols-1 gap-4 pb-5 sm:grid-cols-2 lg:grid-cols-4">
        <Overviewcard
          icon={<FiCheck />}
          status={startup.validationReport?.verdictLabel || "Pending"}
          percentage={score == null ? "—" : `${score}%`}
          description="Validation Score"
          color="text-[#0EB7B8]"
        />
        <Overviewcard
          icon={<LuCircleDollarSign />}
          status={<IoArrowUp />}
          percentage={yearOne == null ? "—" : money(yearOne, currency)}
          description="Year 1 Revenue"
          bgcolor="bg-gradient-to-linear from-[#39E014] to-[#20AB3E]"
          color="text-[#20AB3E]"
        />
        <Overviewcard
          icon={<MdOutlineColorLens />}
          status={startup.brand ? "Ready" : "Pending"}
          percentage={startup.brand ? "Complete" : "Waiting"}
          description="Brand Identity"
          bgcolor="bg-gradient-to-linear from-[#8427E6] to-[#E627CD]"
          color="text-[#20AB3E]"
        />
        <Overviewcard
          icon={<LuPanelsTopLeft />}
          status="Not generated"
          percentage="Website"
          description="Structure Ready"
          bgcolor="bg-gradient-to-linear from-[#E37F30] to-[#BF661F]"
          color="text-[#4B6078]"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-6 lg:flex-row">
        <div className="min-w-0 rounded-2xl bg-white p-4 lg:flex-[1.85]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="min-w-0 break-words font-bold text-xl">Your Startup: {startup.name}</p>
            <button
              type="button"
              onClick={() => router.push("/app/setting?tab=startup")}
              className="flex items-center gap-1 text-[12px] font-bold text-gray-500"
            >
              <RiEditLine className="text-black" />
              Edit Details
            </button>
          </div>
          <div>
            <h1 className="pt-6 text-gray-600 font-bold text-sm">Industry</h1>
            <div className="py-1">
              <p className="inline-block rounded-md bg-[#F0FDFA] p-1 text-[13px] font-bold text-[#28837C]">
                {industryLabel(startup.industry)}
              </p>
            </div>
            <div className="py-1">
              <p className="text-gray-600 text-sm font-bold">Description</p>
              <p className="text-gray-500 py-1">{startup.description}</p>
            </div>
            <div className="flex flex-wrap items-start gap-x-8 gap-y-4 pt-5">
              <div className="min-w-0 flex-1">
                <div className="text-gray-600 font-bold text-sm py-1">
                  Target Market
                </div>
                <div className="text-gray-500 text-sm">{startup.targetMarket}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-gray-600 font-bold text-sm py-1">
                  Budget Range
                </div>
                <div className="text-gray-500 text-sm">{startup.budgetRange}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="min-w-0 rounded-2xl bg-white p-4 lg:flex-1">
          <div className="font-bold text-xl pb-5">Quick Actions</div>
          <div className="grid sm:grid-rows-1 gap-3.5">
            <button
              type="button"
              onClick={exportPlan}
              className="flex items-center justify-between rounded-2xl bg-linear-to-br from-[#15ccbd] to-[#17b7d0] p-4 text-white shadow-md"
            >
              <span className="font-semibold">Download Business Plan</span>
              <RiDownloadLine />
            </button>
            <button
              type="button"
              onClick={exportPlan}
              className="flex items-center justify-between rounded-2xl border-2 p-4 text-black shadow-sm"
            >
              <span className="font-semibold">Export PDF</span>
              <BiSolidFilePdf />
            </button>
            <button
              type="button"
              onClick={regenerate}
              className="flex items-center justify-between rounded-2xl border-2 p-4 text-black shadow-sm"
            >
              <span className="font-semibold">Regenerate Output</span>
              <BsArrowRepeat />
            </button>
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-6 pt-6 lg:flex-row">
        <div className="min-w-0 flex-1 rounded-2xl bg-white p-4">
          <p className="font-bold text-[17px]">Completion Progress</p>
          <OverviewProgress name="Idea Validation" per={percent(progress.ideaValidation)} />
          <OverviewProgress name="Business Plan" per={percent(progress.businessPlan)} />
          <OverviewProgress name="Brand & Design" per={percent(progress.brandDesign)} />
          <OverviewProgress name="Financials Plan" per={percent(progress.financialsPlan)} />
          <OverviewProgress name="Marketing Strategy" per={percent(progress.marketingStrategy)} />
          <OverviewProgress name="Launch Roadmap" per={percent(progress.launchRoadmap)} />
          <OverviewProgress name="Growth & Scaling" per={percent(progress.growthPlan)} />
        </div>
        <div className="min-w-0 flex-1 rounded-2xl bg-white p-4 shadow-lg">
          <p className="font-bold text-[17px]">Recommended Next Steps</p>
          <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4">
            <div className="flex flex-col gap-13 pt-9">
              <p className="bg-linear-to-br from-[#15ccbd] to-[#17b7d0] p-3 rounded-md w-9.5 text-white text-md font-bold">
                <LuPanelsTopLeft />
              </p>
              <div className="bg-linear-to-br from-[#15ccbd] to-[#17b7d0] p-3 rounded-md w-9.5 text-white text-md font-bold">
                <TbSpeakerphone />
              </div>
              <div className="bg-linear-to-br from-[#15ccbd] to-[#17b7d0] p-3 rounded-md w-9.5 text-white text-md font-bold">
                <HiOutlineRocketLaunch />
              </div>
              <div className="bg-linear-to-br from-[#15ccbd] to-[#17b7d0] p-3 rounded-md w-9.5 text-white text-md font-bold">
                <RiTeamLine />
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-12 pt-9">
              <div>
                <div className="flex justify-between">
                  <p className="min-w-0 break-words font-semibold">Complete Website Copy</p>
                  <button
                    type="button"
                    aria-label="Open website"
                    onClick={() => router.push("/app/Website")}
                    className="text-sm text-gray-400"
                  >
                    <MdOutlineArrowForward />
                  </button>
                </div>
                <div className="text-[12px] text-gray-500">
                  Finalize remaining page content
                </div>
              </div>
              <div>
                <div className="flex justify-between">
                  <p className="min-w-0 break-words font-semibold">Review Marketing Plan</p>
                  <button
                    type="button"
                    aria-label="Open marketing"
                    onClick={() => router.push("/app/Marketing")}
                    className="text-sm text-gray-400"
                  >
                    <MdOutlineArrowForward />
                  </button>
                </div>
                <div className="text-[12px] text-gray-500">
                  Check social media strategy
                </div>
              </div>
              <div>
                <div className="flex justify-between">
                  <p className="min-w-0 break-words font-semibold">Prepare Launch</p>
                  <button
                    type="button"
                    aria-label="Open launch plan"
                    onClick={() => router.push("/app/LaunchPlan")}
                    className="text-sm text-gray-400"
                  >
                    <MdOutlineArrowForward />
                  </button>
                </div>
                <div className="text-[12px] text-gray-500">
                  Set up pre-launch checklist
                </div>
              </div>
              <div>
                <div className="flex justify-between">
                  <p className="min-w-0 break-words font-semibold">Define Team Roles</p>
                  <button
                    type="button"
                    aria-label="Open startup settings"
                    onClick={() => router.push("/app/setting?tab=startup")}
                    className="text-sm text-gray-400"
                  >
                    <MdOutlineArrowForward />
                  </button>
                </div>
                <div className="text-[12px] text-gray-500">
                  Assign responsibilities
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup, user }) => <OverviewPage startup={startup} user={user} />}
    </StartupGate>
  );
}
