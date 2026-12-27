"use client";
import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Blend,
  Box,
  Check,
  Copy,
  Download,
  Hexagon,
  Layers,
  Lock,
  PenTool,
  Palette,
  PawPrint,
  RefreshCw,
  Shapes,
  Shield,
  Sparkles,
  Type,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { StartupGate } from "@/components/StartupProvider";
import BrandMockup, { inferKind } from "@/components/brand/Mockups";
import { api } from "@/lib/api";
import { apiMessage } from "@/lib/format";
import { copyText, downloadText } from "@/lib/clientActions";
import { generateStartup } from "@/lib/actions/auth";
import {
  Chip,
  EmptyNote,
  PageHero,
  Reveal,
  SectionCard,
} from "@/components/viz";

const LOGO_STYLES = [
  { id: "minimal", label: "Minimal", hint: "Clean and timeless", icon: Layers },
  { id: "3d", label: "3D", hint: "Depth and light", icon: Box },
  { id: "creative", label: "Creative", hint: "Playful and distinctive", icon: Sparkles },
  { id: "abstract", label: "Abstract", hint: "Symbolic forms", icon: Shapes },
  { id: "lettermark", label: "Lettermark", hint: "Built from the initial", icon: Type },
  { id: "mascot", label: "Mascot", hint: "Friendly character", icon: PawPrint },
  { id: "emblem", label: "Emblem", hint: "Badge or crest", icon: Shield },
  { id: "geometric", label: "Geometric", hint: "Precise shapes", icon: Hexagon },
  { id: "gradient", label: "Gradient", hint: "Vibrant blends", icon: Blend },
  { id: "line-art", label: "Line art", hint: "Elegant outlines", icon: PenTool },
];

const KIND_LABEL = {
  "business-card": "Business cards",
  packaging: "Packaging",
  "app-screen": "App interface",
  website: "Website",
  "social-post": "Social media",
  signage: "Signage",
  stationery: "Stationery",
  merchandise: "Merchandise",
  "pitch-deck": "Pitch deck",
};

function textOn(hex) {
  const value = String(hex || "").replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return "#ffffff";
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#0b1020" : "#ffffff";
}

function hexToRgb(hex) {
  const value = String(hex || "").replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const n = parseInt(full, 16);
  return Number.isNaN(n) ? "" : `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/** Loads the brand's Google Font so previews use the real typeface. */
function useBrandFont(family) {
  useEffect(() => {
    if (!family) return undefined;
    const id = `brand-font-${family.replace(/\W+/g, "-")}`;
    if (document.getElementById(id)) return undefined;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, "+")}:wght@400;600;700;800&display=swap`;
    document.head.appendChild(link);
    return undefined;
  }, [family]);
}

function downloadDataUri(uri, filename) {
  const link = document.createElement("a");
  link.href = uri;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function BrandPage({ startup, reload, user }) {
  const brand = startup.brand;
  const canGenerateLogo = user?.plan && user.plan !== "FREE";
  const options = useMemo(() => brand?.nameOptions || [], [brand]);
  const [selected, setSelected] = useState(brand?.selectedName || options[0]?.name);
  const [busy, setBusy] = useState("");
  const [logoStyle, setLogoStyle] = useState(brand?.logoStyle || "minimal");
  const [direction, setDirection] = useState("");
  useBrandFont(brand?.fontFamily);

  const tagline = options.find((item) => item.name === selected)?.tagline || options[0]?.tagline || "";
  const brandName = selected || startup.name;
  const hasLogo = Boolean(brand?.logoLightUrl || brand?.logoDarkUrl);
  const applications = brand?.applications || [];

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
        await api.post(`/startups/${startup.id}/brand/logo/generate`, {
          style: logoStyle,
          ...(direction.trim() ? { direction: direction.trim() } : {}),
        });
      } else {
        const result = await generateStartup(startup.id, "brand");
        if (!result.success) {
          toast.error(Array.isArray(result.message) ? result.message.join(", ") : result.message || "Could not regenerate the brand");
          return;
        }
      }
      await reload();
      toast.success(label === "logo" ? "Logo generated" : "Brand updated");
    } catch (error) {
      toast.error(apiMessage(error, label === "logo" ? "Could not generate the logo" : "Could not regenerate the brand"));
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
      `Brand name: ${brandName}`,
      tagline && `Tagline: ${tagline}`,
      `Font: ${brand.fontFamily || ""}`,
      `Primary: ${brand.colorPrimary || ""}`,
      `Secondary: ${brand.colorSecondary || ""}`,
      `Accent: ${brand.colorAccent || ""}`,
      `Dark: ${brand.colorDark || ""}`,
      `Light: ${brand.colorLight || ""}`,
      `Voice: ${(brand.voiceTags || []).join(", ")}`,
      ...(options || []).map((item) => `Option - ${item.name}: ${item.tagline || ""}`),
    ];
    downloadText("brand-kit.txt", lines.filter(Boolean).join("\n"));
    toast.success("Brand kit downloaded");
  }

  const colors = [
    { text: "Primary", color: brand?.colorPrimary },
    { text: "Secondary", color: brand?.colorSecondary },
    { text: "Accent", color: brand?.colorAccent },
    { text: "Dark", color: brand?.colorDark },
    { text: "Light", color: brand?.colorLight },
  ].filter((item) => item.color);

  if (!brand) {
    return (
      <div className="space-y-6 p-4 sm:p-6">
        <PageHero eyebrow="Brand and design" title="Your brand identity" subtitle="Names, colours, voice, typography and logo, all in one place." />
        <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-sm text-gray-600">Generate your brand identity first. Then you can design a logo for it.</p>
          <button type="button" disabled={Boolean(busy)} onClick={() => regenerate("brand")} className="xb xb--primary mt-5">
            {busy === "brand" ? <><span className="xb-spinner" aria-hidden /> Generating…</> : "Generate brand identity"}
          </button>
        </div>
      </div>
    );
  }

  const mockupBrand = { ...brand, name: brandName, tagline };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <Reveal>
        <PageHero
          eyebrow="Brand and design"
          title={brandName}
          subtitle={tagline || "Your brand identity at a glance."}
          actions={
            <>
              <button type="button" onClick={downloadKit} className="xb xb--primary xb--sm"><Download size={15} aria-hidden /> Download brand kit</button>
              <button type="button" disabled={Boolean(busy)} onClick={() => regenerate("names")} className="xb xb--sm border-white/25 text-white hover:bg-white/10">
                {busy === "names" ? <><span className="xb-spinner" aria-hidden /> Generating…</> : <><RefreshCw size={15} aria-hidden /> More name options</>}
              </button>
            </>
          }
        >
          <div className="flex flex-wrap gap-2">
            {colors.map((item) => (
              <span key={item.text} className="size-9 rounded-full border-2 border-white/40 shadow-md" style={{ background: item.color }} title={`${item.text} ${item.color}`} />
            ))}
            <Chip tone="indigo" className="ml-1 self-center">{brand.fontFamily}</Chip>
            {(brand.voiceTags || []).map((tag) => <Chip key={tag} tone="violet" className="self-center">{tag}</Chip>)}
          </div>
        </PageHero>
      </Reveal>

      <Reveal index={1}>
        <SectionCard title="Brand name options" subtitle="Choose the name your logo and mockups will use" icon={Wand2}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {options.map((item) => {
              const active = item.name === selected;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => chooseName(item.name)}
                  aria-pressed={active}
                  className={`group relative rounded-2xl border-2 p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                    active ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-white hover:border-indigo-300"
                  }`}
                >
                  <span className={`absolute right-4 top-4 flex size-6 items-center justify-center rounded-full transition-all ${active ? "bg-indigo-600 text-white" : "bg-gray-100 text-transparent group-hover:text-gray-400"}`}>
                    <Check size={14} strokeWidth={3} aria-hidden />
                  </span>
                  <span className="block pr-8 text-xl font-bold text-gray-900" style={{ fontFamily: `"${brand.fontFamily}", system-ui, sans-serif` }}>{item.name}</span>
                  <span className="mt-1.5 block text-sm text-gray-500">{item.tagline}</span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      </Reveal>

      <Reveal index={2}>
        <SectionCard title="Logo studio" subtitle="Pick a style, add direction, and generate a logo made for your brand" icon={Sparkles}>
          {canGenerateLogo ? (
            <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">1. Style</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3" role="radiogroup" aria-label="Logo style">
                  {LOGO_STYLES.map(({ id, label, hint, icon: Icon }) => {
                    const active = logoStyle === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setLogoStyle(id)}
                        className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-all duration-200 ${
                          active ? "border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-500/10" : "border-gray-200 bg-white hover:border-indigo-300 hover:bg-gray-50"
                        }`}
                      >
                        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors ${active ? "bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] text-white" : "bg-gray-100 text-gray-500"}`}>
                          <Icon size={19} aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-gray-900">{label}</span>
                          <span className="block truncate text-xs text-gray-500">{hint}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-gray-400">2. Direction <span className="font-medium normal-case tracking-normal">(optional)</span></h3>
                <textarea
                  value={direction}
                  onChange={(event) => setDirection(event.target.value.slice(0, 200))}
                  rows={3}
                  placeholder="e.g. include a fresh leaf, feel premium and friendly"
                  className="mt-3 w-full resize-none rounded-2xl border-2 border-gray-200 bg-white p-3.5 text-sm text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-indigo-400"
                />
                <p className="mt-1 text-right text-xs text-gray-400">{direction.length}/200</p>

                <button type="button" disabled={Boolean(busy)} onClick={() => regenerate("logo")} className="xb xb--primary xb--full mt-3">
                  {busy === "logo" ? (
                    <><span className="xb-spinner" aria-hidden /> Designing your logo…</>
                  ) : (
                    <><Wand2 size={17} aria-hidden /> {hasLogo ? "Generate a new logo" : "Generate logo"}</>
                  )}
                </button>
                <p className="mt-3 text-xs leading-5 text-gray-500">
                  Logos are drawn for <strong className="text-gray-700">{brandName}</strong> using your industry, brand voice and colour palette. This takes up to a minute.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Preview</h3>
                {busy === "logo" ? (
                  <div className="mt-3 grid gap-4 sm:grid-cols-2" aria-busy>
                    {[0, 1].map((i) => (
                      <div key={i} className={`flex h-56 animate-pulse flex-col items-center justify-center rounded-2xl ${i ? "bg-slate-800" : "bg-gray-100"}`}>
                        <Sparkles className={i ? "text-slate-500" : "text-gray-300"} size={34} aria-hidden />
                        <span className={`mt-3 text-xs font-semibold ${i ? "text-slate-500" : "text-gray-400"}`}>Drawing…</span>
                      </div>
                    ))}
                  </div>
                ) : hasLogo ? (
                  <div className="animate-in fade-in zoom-in-95 duration-500">
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-sm">
                        <Image src={brand.logoLightUrl || brand.logoDarkUrl} alt={`${brandName} logo on a light background`} width={180} height={180} unoptimized className="mx-auto h-44 w-44 object-contain" />
                        <p className="mt-2 text-xs font-semibold text-gray-500">On light</p>
                      </div>
                      <div className="rounded-2xl bg-[#0b1020] p-5 text-center shadow-sm">
                        <Image src={brand.logoDarkUrl || brand.logoLightUrl} alt={`${brandName} logo on a dark background`} width={180} height={180} unoptimized className="mx-auto h-44 w-44 object-contain" />
                        <p className="mt-2 text-xs font-semibold text-slate-400">On dark</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                      <Image src={brand.logoLightUrl || brand.logoDarkUrl} alt="" width={56} height={56} unoptimized className="size-14 shrink-0 object-contain" />
                      <div className="min-w-0" style={{ fontFamily: `"${brand.fontFamily}", system-ui, sans-serif` }}>
                        <p className="truncate text-2xl font-extrabold leading-tight" style={{ color: brand.colorDark }}>{brandName}</p>
                        {tagline && <p className="truncate text-sm" style={{ color: brand.colorPrimary }}>{tagline}</p>}
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {brand.logoStyle && <Chip tone="violet">{LOGO_STYLES.find((s) => s.id === brand.logoStyle)?.label || brand.logoStyle} style</Chip>}
                      <button type="button" className="xb xb--outline xb--sm" onClick={() => downloadDataUri(brand.logoLightUrl || brand.logoDarkUrl, `${brandName}-logo-light.svg`)}><Download size={14} aria-hidden /> Light SVG</button>
                      <button type="button" className="xb xb--outline xb--sm" onClick={() => downloadDataUri(brand.logoDarkUrl || brand.logoLightUrl, `${brandName}-logo-dark.svg`)}><Download size={14} aria-hidden /> Dark SVG</button>
                    </div>
                    {brand.logoConcept && (
                      <p className="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-900"><strong className="font-semibold">The idea: </strong>{brand.logoConcept}</p>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 flex h-56 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 text-center">
                    <Sparkles className="text-indigo-300" size={34} aria-hidden />
                    <p className="mt-3 text-sm font-semibold text-gray-600">Your logo will appear here</p>
                    <p className="text-xs text-gray-400">Choose a style and press generate.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-2xl bg-linear-to-br from-indigo-50 to-purple-50 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm"><Lock size={22} aria-hidden /></span>
                <div>
                  <p className="font-bold text-gray-900">AI logo design is on Starter and Pro</p>
                  <p className="mt-1 text-sm text-gray-600">Pick from ten styles including 3D, abstract and mascot, and get light and dark versions.</p>
                </div>
              </div>
              <Link href="/app/Subscription" className="xb xb--primary shrink-0">Upgrade to unlock</Link>
            </div>
          )}
        </SectionCard>
      </Reveal>

      <Reveal index={3}>
        <SectionCard title="Color palette" subtitle="Click a colour to copy its hex code" icon={Palette}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {colors.map((item) => (
              <button
                key={item.text}
                type="button"
                aria-label={`Copy ${item.text} color ${item.color}`}
                onClick={() => copyText(item.color).then(() => toast.success(`${item.color} copied`))}
                className="group relative flex h-40 flex-col justify-end overflow-hidden rounded-2xl border border-black/5 p-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{ background: item.color, color: textOn(item.color) }}
              >
                <Copy size={16} className="absolute right-4 top-4 opacity-0 transition-opacity group-hover:opacity-80" aria-hidden />
                <span className="text-sm font-bold">{item.text}</span>
                <span className="font-mono text-xs uppercase opacity-90">{item.color}</span>
                <span className="font-mono text-[11px] opacity-70">rgb({hexToRgb(item.color)})</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full">
            {colors.map((item) => <div key={item.text} className="flex-1" style={{ background: item.color }} />)}
          </div>
        </SectionCard>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal index={3}>
          <SectionCard title="Typography" subtitle={brand.fontFamily} icon={Type} className="h-full">
            <div className="rounded-2xl bg-gray-50 p-6" style={{ fontFamily: `"${brand.fontFamily}", system-ui, sans-serif` }}>
              <p className="text-6xl font-extrabold leading-none" style={{ color: brand.colorPrimary }}>Aa</p>
              <p className="mt-4 text-3xl font-bold text-gray-900">{brandName}</p>
              <p className="mt-2 text-xl font-semibold text-gray-700">The quick brown fox jumps over the lazy dog</p>
              <p className="mt-2 text-base text-gray-600">Body copy reads comfortably at this size, with clear spacing and strong contrast.</p>
              <p className="mt-3 break-all text-sm tracking-wider text-gray-400">ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789</p>
            </div>
          </SectionCard>
        </Reveal>

        <Reveal index={4}>
          <SectionCard title="Voice and personality" subtitle="How the brand speaks" icon={Sparkles} className="h-full">
            <div className="grid grid-cols-2 gap-3">
              {(brand.voiceTags || []).map((tag, index) => (
                <div key={tag} className="flex flex-col items-center rounded-2xl bg-gray-50 p-5 text-center transition-colors hover:bg-indigo-50">
                  <span className="flex size-12 items-center justify-center rounded-full text-lg font-extrabold text-white shadow-md" style={{ background: [brand.colorPrimary, brand.colorSecondary, brand.colorAccent, brand.colorDark][index % 4] }}>
                    {tag.charAt(0).toUpperCase()}
                  </span>
                  <span className="mt-3 font-bold capitalize text-gray-900">{tag}</span>
                </div>
              ))}
            </div>
          </SectionCard>
        </Reveal>
      </div>

      <Reveal index={4}>
        <SectionCard title="Brand applications" subtitle="How the identity looks in the real world" icon={Layers}>
          {applications.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {applications.map((item) => (
                <article key={item.title} className="group overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div className="aspect-video overflow-hidden bg-white">
                    <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                      <BrandMockup application={item} brand={mockupBrand} />
                    </div>
                  </div>
                  <div className="p-5">
                    <Chip tone="indigo">{KIND_LABEL[inferKind(item)] || "Application"}</Chip>
                    <h3 className="mt-3 font-bold text-gray-900">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-gray-500">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyNote>Brand applications will appear after the brand is generated.</EmptyNote>
          )}
        </SectionCard>
      </Reveal>
    </div>
  );
}

export default function Page() {
  return (
    <StartupGate>
      {({ startup, reload, user }) => (
        <BrandPage key={startup.brand?.id || "no-brand"} startup={startup} reload={reload} user={user} />
      )}
    </StartupGate>
  );
}
