"use client";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React, { useState } from "react";
import Image from "next/image";
import { RiDownloadLine, RiRefreshLine } from "react-icons/ri";
import { IoCheckmarkCircle } from "react-icons/io5";
import { RiLeafLine } from "react-icons/ri";
import { GoShieldCheck } from "react-icons/go";
import { IoFlashOutline } from "react-icons/io5";
import { FaRegHeart } from "react-icons/fa";
import { StartupGate } from "@/components/StartupProvider";
import { api } from "@/lib/api";
import { apiMessage } from "@/lib/format";
import { copyText, downloadText } from "@/lib/clientActions";
import { generateStartup } from "@/lib/actions/auth";
import { toast } from "sonner";
import Link from "next/link";

const voiceIcons = [
  { icon: <RiLeafLine />, color: "from-green-500" },
  { icon: <GoShieldCheck />, color: "from-indigo-500" },
  { icon: <IoFlashOutline />, color: "from-purple-500" },
  { icon: <FaRegHeart />, color: "from-pink-500" },
];

function BrandPage({ startup, reload, user }) {
  const brand = startup.brand;
  const canGenerateLogo = user?.plan && user.plan !== "FREE";
  const options = brand?.nameOptions || [];
  const [selected, setSelected] = useState(brand?.selectedName || options[0]?.name);
  const [busy, setBusy] = useState("");

  async function chooseName(name) {
    setSelected(name);
    try {
      await api.patch(`/startups/${startup.id}/brand/select-name`, { name });
      toast.success(`${name} selected`);
    } catch (error) {
      toast.error(apiMessage(error, "Could not save the brand name"));
    }
  }

  async function regenerate(label) {
    if (label === "logo" && !canGenerateLogo) return;
    setBusy(label);
    try {
      if (label === "logo") {
        await api.post(`/startups/${startup.id}/brand/logo/generate`);
      } else {
        const result = await generateStartup(startup.id, "brand");
        if (!result.success) {
          toast.error(result.message || "Could not regenerate the brand");
          return;
        }
      }
      await reload();
      toast.success(label === "logo" ? "Logo generated" : "Brand updated");
    } catch (error) {
      toast.error(apiMessage(error, "Could not regenerate the brand"));
    } finally {
      setBusy("");
    }
  }

  function downloadKit() {
    if (!brand) {
      toast.error("Generate a brand before downloading the kit");
      return;
    }
    const lines = [
      `Selected name: ${selected || brand.selectedName || ""}`,
      `Font: ${brand.fontFamily || ""}`,
      `Primary: ${brand.colorPrimary || ""}`,
      `Secondary: ${brand.colorSecondary || ""}`,
      `Accent: ${brand.colorAccent || ""}`,
      `Dark: ${brand.colorDark || ""}`,
      `Light: ${brand.colorLight || ""}`,
      `Voice: ${(brand.voiceTags || []).join(", ")}`,
      ...(brand.logoLightUrl || brand.logoDarkUrl ? [
        `Light logo: ${brand.logoLightUrl || ""}`,
        `Dark logo: ${brand.logoDarkUrl || ""}`,
      ] : []),
      ...(options || []).map((item) => `${item.name}: ${item.tagline || ""}`),
    ];
    downloadText("brand-kit.txt", lines.filter(Boolean).join("\n"));
    toast.success("Brand kit downloaded");
  }

  const brandname = options.map((item) => ({
    title: item.name,
    desc: item.tagline,
    active: item.name === selected,
  }));

  const color = [
    { text: "Primary", color: brand?.colorPrimary },
    { text: "Secondary", color: brand?.colorSecondary },
    { text: "Accent", color: brand?.colorAccent },
    { text: "Dark", color: brand?.colorDark },
    { text: "Light", color: brand?.colorLight },
  ].filter((item) => item.color);

  const BrandVioce = (brand?.voiceTags || []).map((text, index) => ({
    text,
    icon: voiceIcons[index % voiceIcons.length].icon,
    color: voiceIcons[index % voiceIcons.length].color,
  }));

  const BrandApp = (brand?.applications || []).map((item) => ({
    img: item.imageUrl || "/images/img1.jpg",
    title: item.title,
    desc: item.description,
  }));

  return (
    <div className="w-full bg-gray-50 p-5 sm:p-8 ">
      <div className="mb-6 flex flex-wrap items-center justify-end">
        <div className="flex w-full items-end justify-end md:block md:w-auto">
          <button type="button" onClick={downloadKit} className="cursor-pointer  bg-linear-to-r p-4 gap-3 from-indigo-500 to-purple-500 rounded-2xl font-semibold text-white flex justify-center items-center">
            <RiDownloadLine />
            Download Brand kit
          </button>
        </div>
      </div>

      <Card className={"mt-4 mb-6 p-6 rounded-2xl"}>
        <CardHeader>
          <CardTitle className={"text-xl font-bold text-gray-900 mb-3 "}>
            Brand Name Options
          </CardTitle>
        </CardHeader>
        <CardContent className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 "}>
          {brandname.map((item, idx) => (
            <Card
              key={idx}
              onClick={() => chooseName(item.title)}
              className={`py-5  sm:p-6  cursor-pointer  transition-all  border-2 border-gray-200 ease-in-out   ${item.active ? "bg-indigo-50  border-indigo-500  " : "   hover:border-indigo-300"}`}
            >
              <CardHeader>
                <CardTitle className={"text-xl font-bold text-gray-900 mb-2 "}>
                  {item.title}
                </CardTitle>
                <CardDescription>{item.desc}</CardDescription>
                <CardAction>
                  {item.active && (
                    <IoCheckmarkCircle className="text-indigo-500 size-6" />
                  )}
                </CardAction>
              </CardHeader>
            </Card>
          ))}
        </CardContent>
        <CardFooter className={"border-0 bg-white"}>
          <button type="button" disabled={Boolean(busy)} onClick={() => regenerate("names")} className="whitespace-nowrap text-indigo-500 px-4 py-2 font-medium transition-all cursor-pointer flex justify-between items-center gap-2 hover:bg-indigo-50 rounded-lg">
            <RiRefreshLine />
            {busy === "names" ? "Generating..." : "Generate More Options"}
          </button>
        </CardFooter>
      </Card>

      <Card className={"mt-4 mb-6 p-6 rounded-2xl"}>
        <CardHeader>
          <CardTitle className={"text-xl font-bold text-gray-900 mb-3 "}>
            Logo Design
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!brand ? (
            <div className="rounded-xl bg-slate-50 p-5">
              <p className="text-sm text-slate-600">
                Generate your brand identity before creating its logo.
              </p>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => regenerate("brand")}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {busy === "brand" ? "Generating brand..." : "Generate brand identity"}
              </button>
            </div>
          ) : canGenerateLogo ? (
            <div className="space-y-5">
              <p className="text-sm text-slate-600">
                Generate a custom AI logo based on your startup and brand palette.
              </p>
              {brand.logoLightUrl || brand.logoDarkUrl ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-white p-5 text-center shadow-sm">
                    <Image
                      src={brand.logoLightUrl || brand.logoDarkUrl}
                      alt={`${selected || startup.name} logo on a light background`}
                      width={160}
                      height={160}
                      unoptimized
                      className="mx-auto h-40 w-40 object-contain"
                    />
                    <p className="mt-2 text-sm font-medium text-slate-600">Light preview</p>
                  </div>
                  <div className="rounded-xl bg-slate-900 p-5 text-center shadow-sm">
                    <Image
                      src={brand.logoDarkUrl || brand.logoLightUrl}
                      alt={`${selected || startup.name} logo on a dark background`}
                      width={160}
                      height={160}
                      unoptimized
                      className="mx-auto h-40 w-40 object-contain"
                    />
                    <p className="mt-2 text-sm font-medium text-slate-300">Dark preview</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                  Your generated logo will appear here.
                </div>
              )}
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => regenerate("logo")}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RiRefreshLine />
                {busy === "logo"
                  ? "Generating logo..."
                  : brand.logoLightUrl || brand.logoDarkUrl
                    ? "Regenerate logo"
                    : "Generate AI logo"}
              </button>
            </div>
          ) : (
            <div className="rounded-xl bg-indigo-50 p-5">
              <p className="text-sm text-slate-700">Logo generation is available on Starter and Pro plans.</p>
              <Link href="/app/Subscription" className="mt-3 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                Upgrade to unlock
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className={"mt-4 mb-6 p-6 rounded-2xl"}>
        <CardHeader>
          <CardTitle className={"text-xl font-bold text-gray-900 mb-3 "}>
            Color Palette
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
            {color.map((item, idx) => (
              <div
                key={idx}
                className="justify-center flex items-center flex-col gap-2"
              >
                <button
                  type="button"
                  aria-label={`Copy ${item.text} color`}
                  onClick={() => {
                    copyText(item.color).then(() => toast.success(`${item.color} copied`));
                  }}
                  className="rounded-xl h-22 w-22 sm:h-32 sm:w-32 hover:scale-105 transition-transform shadow-md ease-in"
                  style={{ backgroundColor: item.color }}
                />
                <h2 className="text-sm font-semibold">{item.text}</h2>
                <p className="text-xs font-mono  text-gray-600">{item.color}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card className={"mt-4 mb-6  py-6 px-3 sm:p-6 rounded-2xl"}>
        <CardHeader>
          <CardTitle className={"text-xl whitespace-nowrap font-bold text-gray-900 mb-3 "}>
            Brand Voice & Personality
          </CardTitle>
        </CardHeader>

        <CardContent className={"grid-cols-2 sm:grid-cols-4 grid gap-4"}>
          {BrandVioce.map((item, idx) => (
            <div key={idx} className=" py-6 px-3 sm:p-6 bg-gray-50 rounded-xl text-center">
              <div
                className={`w-16 h-16 text-white text-2xl bg-linear-to-br ${item.color}  to-white rounded-full flex items-center justify-center mx-auto mb-4`}
              >
                {item.icon}
              </div>

              <h3 className="font-bold text-gray-900">{item.text}</h3>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className={"mt-4 mb-6 py-6 px-3 sm:p-6  rounded-2xl"}>
        <CardHeader>
          <CardTitle className={"text-xl font-bold text-gray-900 mb-3 "}>
            Typography
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="rounded-xl bg-gray-50  py-6 px-3 sm:p-6 space-y-3">
            <div className=" flex justify-between items-center mb-4">
              <h3 className="text-gray-900 font-semibold ">Primary Font</h3>
              <span className="text-sm  text-gray-600">{brand?.fontFamily || "—"}</span>
            </div>

            <h1 className="text-xl  whitespace-nowrap sm:text-4xl text-gray-900 font-bold">
              The quick brown fox
            </h1>
            <h2 className="text-lg sm:text-2xl text-gray-800 font-semibold">
              The quick brown fox
            </h2>
            <h3 className="text-sm sm:text-lg text-gray-700 ">The quick brown fox</h3>
            <h4 className="text-xs sm:text-sm text-gray-600 ">The quick brown fox</h4>
          </div>
        </CardContent>
      </Card>

      <Card className={"mt-4 mb-6 py-6 px-3 sm:p-6  rounded-2xl"}>
        <CardHeader>
          <CardTitle className={"text-xl font-bold text-gray-900 mb-3 "}>
            Brand Applications
          </CardTitle>
        </CardHeader>

        <CardContent className={"grid-cols-1 sm:grid-cols-2 md:grid-cols-3 grid gap-4 "}>
          {BrandApp.map((item, idx) => (
            <div key={idx} className="p-6 bg-gray-50 rounded-xl ">
              <div className="aspect-video rounded-lg bg-white shadow-md flex justify-center items-center mb-4">
                <Image
                  className="h-full w-full rounded-lg object-cover"
                  src={item.img}
                  alt={item.title}
                  width={640}
                  height={360}
                />
              </div>

              <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
              <p className="text-sm text-gray-600"> {item.desc}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup, reload, user }) => (
        <BrandPage
          key={startup.brand?.id || "no-brand"}
          startup={startup}
          reload={reload}
          user={user}
        />
      )}
    </StartupGate>
  );
}
