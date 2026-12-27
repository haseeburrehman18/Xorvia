"use client";
import { useId } from "react";

/**
 * Brand application mockups, drawn as SVG from the brand's own colours, name,
 * typeface and logo. Nothing is fetched, so a mockup can never render blank.
 */

const KIND_PATTERNS = [
  ["business-card", /business card|card/i],
  ["packaging", /packag|box|bottle|label|pouch/i],
  ["app-screen", /app|dashboard|ui kit|interface|screen/i],
  ["website", /web|landing|site|page/i],
  ["social-post", /social|instagram|post|campaign|ads?\b/i],
  ["signage", /sign|storefront|store|shop|banner|billboard|poster/i],
  ["stationery", /stationery|letterhead|envelope|document|invoice|brochure/i],
  ["merchandise", /merch|t-?shirt|apparel|mug|tote|uniform|swag/i],
  ["pitch-deck", /pitch|deck|presentation|slide/i],
];

export function inferKind(application) {
  if (application?.kind) return application.kind;
  const text = `${application?.title || ""} ${application?.description || ""}`;
  return KIND_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0] || "website";
}

function clip(text, max) {
  const value = String(text || "").trim();
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
}

/** Splits text into at most `maxLines` lines of roughly `maxChars` characters, breaking on spaces. */
function wrapLines(text, maxChars, maxLines) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    if (current && `${current} ${word}`.length > maxChars) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);
  const kept = lines.slice(0, maxLines);
  if (lines.length > maxLines) kept[maxLines - 1] = clip(`${kept[maxLines - 1]} …`, maxChars + 1);
  return kept;
}

/** Picks black or white text for a background colour. */
function readableOn(hex) {
  const value = String(hex || "").replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return "#ffffff";
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#0b1020" : "#ffffff";
}

function Mark({ x, y, size, brand, dark = false }) {
  const logo = dark ? brand.logoDarkUrl || brand.logoLightUrl : brand.logoLightUrl || brand.logoDarkUrl;
  if (logo) return <image href={logo} x={x} y={y} width={size} height={size} preserveAspectRatio="xMidYMid meet" />;
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} rx={size * 0.28} fill={brand.colorPrimary} />
      <text x={x + size / 2} y={y + size * 0.68} textAnchor="middle" fontSize={size * 0.56} fontWeight="700" fill={readableOn(brand.colorPrimary)}>
        {(brand.name || "X").charAt(0).toUpperCase()}
      </text>
    </g>
  );
}

function Frame({ brand, children, id }) {
  return (
    <svg viewBox="0 0 640 360" role="img" aria-label={`${brand.name} mockup`} className="h-full w-full" style={{ fontFamily: `"${brand.fontFamily}", system-ui, sans-serif` }}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={brand.colorLight} />
          <stop offset="100%" stopColor={brand.colorSecondary} stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`${id}-brand`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={brand.colorPrimary} />
          <stop offset="100%" stopColor={brand.colorSecondary} />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#0b1020" floodOpacity="0.22" />
        </filter>
      </defs>
      <rect width="640" height="360" fill={`url(#${id}-bg)`} />
      <circle cx="570" cy="40" r="90" fill={brand.colorAccent} opacity="0.12" />
      <circle cx="40" cy="340" r="110" fill={brand.colorPrimary} opacity="0.1" />
      {children}
    </svg>
  );
}

const Lines = ({ x, y, widths, color, gap = 11, height = 4 }) =>
  widths.map((w, i) => <rect key={i} x={x} y={y + i * gap} width={w} height={height} rx={height / 2} fill={color} opacity="0.35" />);

const SCENES = {
  "business-card": ({ brand, id, tagline }) => (
    <>
      <g transform="rotate(-8 230 190)" filter={`url(#${id}-shadow)`}>
        <rect x="90" y="110" width="290" height="170" rx="14" fill={brand.colorDark} />
        <Mark x={116} y={134} size={48} brand={brand} dark />
        <text x="116" y="228" fontSize="22" fontWeight="700" fill={readableOn(brand.colorDark)}>{clip(brand.name, 20)}</text>
        <text x="116" y="248" fontSize="11" fill={readableOn(brand.colorDark)} opacity="0.7">{clip(tagline, 38)}</text>
        <rect x="116" y="262" width="40" height="3" rx="1.5" fill={brand.colorAccent} />
      </g>
      <g transform="rotate(6 430 210)" filter={`url(#${id}-shadow)`}>
        <rect x="300" y="130" width="250" height="150" rx="14" fill="#ffffff" />
        <rect x="300" y="130" width="10" height="150" rx="5" fill={`url(#${id}-brand)`} />
        <text x="332" y="170" fontSize="15" fontWeight="700" fill={brand.colorDark}>Alex Morgan</text>
        <text x="332" y="188" fontSize="10" fill={brand.colorPrimary}>Founder</text>
        <Lines x={332} y={214} widths={[130, 110, 150]} color={brand.colorDark} />
      </g>
    </>
  ),
  packaging: ({ brand, id, tagline }) => (
    <g filter={`url(#${id}-shadow)`}>
      <polygon points="190,120 450,120 500,80 240,80" fill={brand.colorSecondary} />
      <polygon points="450,120 500,80 500,250 450,290" fill={brand.colorDark} />
      <rect x="190" y="120" width="260" height="170" fill={`url(#${id}-brand)`} />
      <rect x="190" y="215" width="260" height="42" fill={brand.colorAccent} opacity="0.95" />
      <Mark x={212} y={138} size={44} brand={brand} dark />
      <text x="270" y="166" fontSize="21" fontWeight="700" fill={readableOn(brand.colorPrimary)}>{clip(brand.name, 14)}</text>
      <text x="270" y="184" fontSize="10" fill={readableOn(brand.colorPrimary)} opacity="0.8">{clip(tagline, 26)}</text>
      <text x="212" y="242" fontSize="13" fontWeight="700" fill={readableOn(brand.colorAccent)}>Made with care</text>
      <circle cx="418" cy="146" r="14" fill="#ffffff" opacity="0.25" />
    </g>
  ),
  "app-screen": ({ brand, id, tagline }) => (
    <>
      <g filter={`url(#${id}-shadow)`}>
        <rect x="230" y="22" width="180" height="318" rx="26" fill={brand.colorDark} />
        <rect x="238" y="30" width="164" height="302" rx="20" fill="#ffffff" />
        <path d="M238 50 a20 20 0 0 1 20 -20 h124 a20 20 0 0 1 20 20 v52 h-164z" fill={`url(#${id}-brand)`} />
        <Mark x={250} y={44} size={26} brand={brand} dark />
        <text x="282" y="62" fontSize="12" fontWeight="700" fill={readableOn(brand.colorPrimary)}>{clip(brand.name, 12)}</text>
        <text x="250" y="90" fontSize="9" fill={readableOn(brand.colorPrimary)} opacity="0.85">{clip(tagline, 30)}</text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="250" y={118 + i * 52} width="140" height="42" rx="10" fill={brand.colorLight} />
            <circle cx="270" cy={139 + i * 52} r="11" fill={[brand.colorPrimary, brand.colorSecondary, brand.colorAccent][i]} />
            <rect x="290" y={130 + i * 52} width="70" height="5" rx="2.5" fill={brand.colorDark} opacity="0.6" />
            <rect x="290" y={142 + i * 52} width="48" height="4" rx="2" fill={brand.colorDark} opacity="0.25" />
          </g>
        ))}
        <rect x="250" y="288" width="140" height="30" rx="15" fill={brand.colorPrimary} />
        <text x="320" y="307" textAnchor="middle" fontSize="11" fontWeight="700" fill={readableOn(brand.colorPrimary)}>Get started</text>
      </g>
      <g filter={`url(#${id}-shadow)`}>
        <rect x="445" y="90" width="150" height="70" rx="14" fill="#ffffff" />
        <rect x="459" y="106" width="46" height="8" rx="4" fill={brand.colorDark} opacity="0.7" />
        <text x="459" y="142" fontSize="22" fontWeight="700" fill={brand.colorPrimary}>+24%</text>
        <rect x="45" y="200" width="150" height="70" rx="14" fill="#ffffff" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={60 + i * 24} y={252 - (12 + ((i * 7) % 5) * 7)} width="14" height={12 + ((i * 7) % 5) * 7} rx="4" fill={i === 4 ? brand.colorAccent : brand.colorPrimary} />)}
      </g>
    </>
  ),
  website: ({ brand, id, tagline }) => (
    <g filter={`url(#${id}-shadow)`}>
      <rect x="60" y="34" width="520" height="292" rx="14" fill="#ffffff" />
      <path d="M60 48 a14 14 0 0 1 14 -14 h492 a14 14 0 0 1 14 14 v16 h-520z" fill={brand.colorLight} />
      {[0, 1, 2].map((i) => <circle key={i} cx={78 + i * 14} cy="49" r="4" fill={["#f87171", "#fbbf24", "#34d399"][i]} />)}
      <Mark x={80} y={78} size={26} brand={brand} />
      <text x="112" y="97" fontSize="14" fontWeight="700" fill={brand.colorDark}>{clip(brand.name, 14)}</text>
      {["Product", "About", "Pricing"].map((label, i) => <text key={label} x={380 + i * 56} y="96" fontSize="10" fill={brand.colorDark} opacity="0.65">{label}</text>)}
      <rect x="80" y="118" width="250" height="150" rx="0" fill="none" />
      <text x="80" y="150" fontSize="24" fontWeight="800" fill={brand.colorDark}>{clip(tagline, 22)}</text>
      <Lines x={80} y={172} widths={[230, 200, 150]} color={brand.colorDark} gap={13} />
      <rect x="80" y="222" width="104" height="32" rx="16" fill={`url(#${id}-brand)`} />
      <text x="132" y="242" textAnchor="middle" fontSize="11" fontWeight="700" fill={readableOn(brand.colorPrimary)}>Get started</text>
      <rect x="360" y="116" width="196" height="146" rx="16" fill={`url(#${id}-brand)`} />
      <circle cx="458" cy="189" r="40" fill="#ffffff" opacity="0.2" />
      <circle cx="500" cy="150" r="14" fill={brand.colorAccent} />
      {[0, 1, 2].map((i) => <rect key={i} x={80 + i * 168} y="282" width="150" height="30" rx="8" fill={brand.colorLight} />)}
    </g>
  ),
  "social-post": ({ brand, id, tagline }) => (
    <>
      <g filter={`url(#${id}-shadow)`}>
        <rect x="150" y="30" width="300" height="300" rx="20" fill={`url(#${id}-brand)`} />
        <circle cx="400" cy="90" r="70" fill="#ffffff" opacity="0.14" />
        <circle cx="190" cy="300" r="60" fill={brand.colorAccent} opacity="0.35" />
        <Mark x={176} y={56} size={42} brand={brand} dark />
        {wrapLines(tagline, 15, 3).map((line, i) => (
          <text key={i} x="176" y={158 + i * 34} fontSize="28" fontWeight="800" fill={readableOn(brand.colorPrimary)}>{line}</text>
        ))}
        <rect x="176" y="262" width="110" height="34" rx="17" fill="#ffffff" />
        <text x="231" y="284" textAnchor="middle" fontSize="12" fontWeight="700" fill={brand.colorPrimary}>Learn more</text>
      </g>
      <g filter={`url(#${id}-shadow)`}>
        <rect x="478" y="70" width="110" height="196" rx="16" fill={brand.colorDark} />
        <Mark x={494} y={86} size={26} brand={brand} dark />
        <rect x="494" y="190" width="78" height="8" rx="4" fill={brand.colorAccent} />
        <rect x="494" y="206" width="56" height="6" rx="3" fill="#ffffff" opacity="0.5" />
      </g>
    </>
  ),
  signage: ({ brand, id }) => (
    <g filter={`url(#${id}-shadow)`}>
      <rect x="110" y="40" width="420" height="280" rx="6" fill="#ffffff" />
      <rect x="110" y="40" width="420" height="64" fill={brand.colorDark} />
      <Mark x={140} y={50} size={44} brand={brand} dark />
      <text x="196" y="82" fontSize="28" fontWeight="800" fill={readableOn(brand.colorDark)}>{clip(brand.name, 16)}</text>
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${110 + i * 30} 104 h30 l-4 34 a11 11 0 0 1 -22 0z`} fill={i % 2 ? brand.colorLight : brand.colorPrimary} />
      ))}
      <rect x="140" y="160" width="140" height="130" rx="6" fill={brand.colorLight} />
      <rect x="140" y="160" width="140" height="130" rx="6" fill="none" stroke={brand.colorDark} strokeWidth="3" opacity="0.5" />
      <rect x="320" y="160" width="76" height="130" rx="6" fill={brand.colorPrimary} opacity="0.9" />
      <circle cx="380" cy="228" r="4" fill="#ffffff" />
      <rect x="420" y="160" width="80" height="62" rx="6" fill={brand.colorLight} />
      <text x="460" y="262" textAnchor="middle" fontSize="12" fontWeight="700" fill={brand.colorPrimary}>OPEN</text>
    </g>
  ),
  stationery: ({ brand, id, tagline }) => (
    <>
      <g transform="rotate(-4 220 190)" filter={`url(#${id}-shadow)`}>
        <rect x="90" y="28" width="250" height="310" rx="6" fill="#ffffff" />
        <rect x="90" y="28" width="250" height="8" fill={`url(#${id}-brand)`} />
        <Mark x={110} y={54} size={34} brand={brand} />
        <text x="152" y="75" fontSize="14" fontWeight="700" fill={brand.colorDark}>{clip(brand.name, 14)}</text>
        <Lines x={110} y={130} widths={[170, 190, 150, 180, 120, 190, 160]} color={brand.colorDark} gap={16} />
        <text x="110" y="310" fontSize="9" fill={brand.colorPrimary} fontWeight="700">{clip(tagline, 36)}</text>
      </g>
      <g transform="rotate(5 440 250)" filter={`url(#${id}-shadow)`}>
        <rect x="330" y="190" width="240" height="130" rx="8" fill={brand.colorLight} />
        <path d="M330 198 L450 262 L570 198" fill="none" stroke={brand.colorPrimary} strokeWidth="3" />
        <Mark x={500} y={274} size={32} brand={brand} />
      </g>
    </>
  ),
  merchandise: ({ brand, id }) => (
    <>
      <g filter={`url(#${id}-shadow)`}>
        <path d="M150 70 L205 48 Q240 76 275 48 L330 70 L372 118 L338 146 L322 126 L322 300 L158 300 L158 126 L142 146 L108 118 Z" fill={brand.colorPrimary} />
        <path d="M205 48 Q240 76 275 48 L268 44 Q240 66 212 44 Z" fill={brand.colorDark} opacity="0.35" />
        <Mark x={208} y={110} size={64} brand={brand} dark />
        <text x="240" y="208" textAnchor="middle" fontSize="16" fontWeight="800" fill={readableOn(brand.colorPrimary)}>{clip(brand.name, 12)}</text>
      </g>
      <g filter={`url(#${id}-shadow)`}>
        <rect x="430" y="150" width="104" height="116" rx="14" fill={brand.colorDark} />
        <path d="M534 176 h22 a22 22 0 0 1 0 54 h-22" fill="none" stroke={brand.colorDark} strokeWidth="14" />
        <Mark x={452} y={176} size={60} brand={brand} dark />
        <rect x="430" y="150" width="104" height="10" rx="5" fill={brand.colorAccent} />
      </g>
    </>
  ),
  "pitch-deck": ({ brand, id, tagline }) => (
    <>
      <g filter={`url(#${id}-shadow)`} transform="translate(46 -8) rotate(4 380 190)">
        <rect x="330" y="86" width="240" height="135" rx="10" fill={brand.colorLight} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={356 + i * 44} y={190 - (30 + i * 20)} width="28" height={30 + i * 20} rx="5" fill={i === 3 ? brand.colorAccent : brand.colorSecondary} />)}
      </g>
      <g filter={`url(#${id}-shadow)`}>
        <rect x="70" y="60" width="400" height="225" rx="12" fill={brand.colorDark} />
        <rect x="70" y="60" width="400" height="225" rx="12" fill={`url(#${id}-brand)`} opacity="0.28" />
        <Mark x={96} y={84} size={36} brand={brand} dark />
        <text x="96" y="176" fontSize="34" fontWeight="800" fill={readableOn(brand.colorDark)}>{clip(brand.name, 14)}</text>
        <text x="96" y="204" fontSize="14" fill={readableOn(brand.colorDark)} opacity="0.75">{clip(tagline, 40)}</text>
        <rect x="96" y="224" width="70" height="4" rx="2" fill={brand.colorAccent} />
        <text x="96" y="262" fontSize="10" fill={readableOn(brand.colorDark)} opacity="0.55">Investor presentation</text>
      </g>
    </>
  ),
};

export default function BrandMockup({ application, brand }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const kind = inferKind(application);
  const Scene = SCENES[kind] || SCENES.website;
  const safeBrand = {
    ...brand,
    colorPrimary: brand.colorPrimary || "#4a6cf7",
    colorSecondary: brand.colorSecondary || "#9d6cff",
    colorAccent: brand.colorAccent || "#0db7be",
    colorDark: brand.colorDark || "#0b1020",
    colorLight: brand.colorLight || "#f6f5fb",
    fontFamily: brand.fontFamily || "Inter",
  };
  return (
    <Frame brand={safeBrand} id={id}>
      <Scene brand={safeBrand} id={id} tagline={String(brand.tagline || "Built for what's next")} />
    </Frame>
  );
}
