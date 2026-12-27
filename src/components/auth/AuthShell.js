"use client"
import Image from "next/image"
import Link from "next/link"
import { Plus_Jakarta_Sans } from "next/font/google"
import "./auth.css"
import {
  ChartIcon,
  PaletteIcon,
  RocketIcon,
  SearchCheckIcon,
} from "./icons"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--xv-font",
  display: "swap",
})

const FEATURES = [
  { icon: <SearchCheckIcon />, label: "Validate your idea", hint: "Market size, personas and competitors" },
  { icon: <PaletteIcon />, label: "Build your brand", hint: "Names, palette, voice and logo" },
  { icon: <ChartIcon />, label: "Plan the money", hint: "Projections, pricing and break-even" },
  { icon: <RocketIcon />, label: "Launch with a roadmap", hint: "Checklist, schedule and first 30 days" },
]

const MountainArt = () => (
  <svg className="xv-art" viewBox="0 0 760 460" preserveAspectRatio="xMaxYMax slice" aria-hidden>
    <defs>
      <radialGradient id="xvGlow" cx="80%" cy="52%" r="58%">
        <stop offset="0" stopColor="#c2a0ff" stopOpacity="0.85" />
        <stop offset="0.45" stopColor="#7a4cf5" stopOpacity="0.42" />
        <stop offset="1" stopColor="#1a1040" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="xvMtnBack" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9a74ff" />
        <stop offset="0.45" stopColor="#5434cc" />
        <stop offset="1" stopColor="#1a1050" />
      </linearGradient>
      <linearGradient id="xvMtnFront" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a2cb4" />
        <stop offset="1" stopColor="#150b3d" />
      </linearGradient>
      <linearGradient id="xvWaveLine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7a4cf5" stopOpacity="0" />
        <stop offset="0.3" stopColor="#efe6ff" />
        <stop offset="1" stopColor="#9b6dff" stopOpacity="0.65" />
      </linearGradient>
      <filter id="xvBlur" x="-10%" y="-50%" width="120%" height="200%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
    <rect className="xv-art-glow" width="760" height="460" fill="url(#xvGlow)" />
    <path d="M120 360 L230 300 L300 322 L390 250 L440 280 L520 200 L585 150 L640 105 L690 150 L725 138 L760 165 L760 460 L120 460 Z" fill="url(#xvMtnBack)" />
    <path d="M640 105 L690 150 L668 215 L630 190 L612 140 Z" fill="#e4d4ff" opacity="0.55" />
    <path d="M640 105 L612 140 L585 150 L598 205 L630 190 Z" fill="#9a73ff" opacity="0.6" />
    <path d="M585 150 L598 205 L560 250 L520 200 Z" fill="#7c58f0" opacity="0.5" />
    <path d="M520 200 L560 250 L530 292 L490 240 Z" fill="#c9b0ff" opacity="0.32" />
    <path d="M390 250 L440 280 L410 322 L360 292 Z" fill="#a888ff" opacity="0.3" />
    <path d="M690 150 L725 138 L735 200 L700 230 L668 215 Z" fill="#6d46e8" opacity="0.55" />
    <path d="M585 150 L640 105 L690 150" fill="none" stroke="#f1e8ff" strokeOpacity="0.75" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M390 250 L440 280 L520 200" fill="none" stroke="#d9c8ff" strokeOpacity="0.45" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M60 385 L160 345 L250 372 L340 335 L430 362 L520 320 L610 350 L700 300 L760 320 L760 460 L60 460 Z" fill="url(#xvMtnFront)" />
    <path d="M160 345 L250 372 M340 335 L430 362 M520 320 L610 350 M610 350 L700 300" fill="none" stroke="#b79bff" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M0 395 C110 345 240 338 360 372 C480 406 620 420 760 392 L760 460 L0 460 Z" fill="#110930" opacity="0.96" />
    <path d="M0 395 C110 345 240 338 360 372 C480 406 620 420 760 392" fill="none" stroke="url(#xvWaveLine)" strokeWidth="5" filter="url(#xvBlur)" />
    <path d="M0 395 C110 345 240 338 360 372 C480 406 620 420 760 392" fill="none" stroke="url(#xvWaveLine)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M0 432 C140 408 300 402 430 426 C540 446 660 440 760 426 L760 460 L0 460 Z" fill="#0b0622" opacity="0.95" />
    <path d="M0 432 C140 408 300 402 430 426 C540 446 660 440 760 426" fill="none" stroke="#7a4cf5" strokeOpacity="0.55" strokeWidth="1.5" />
  </svg>
)

/**
 * Two-column frame used by every authentication screen: brand panel on the
 * left, the active form on the right.
 */
export default function AuthShell({
  children,
  ariaLabel,
  headline = (
    <>
      From idea to launch,
      <br />
      in one workspace
    </>
  ),
  lead = "Xorvia turns a single idea into a validated plan, a brand, financials and a launch roadmap.",
}) {
  return (
    <main className={`xv-page ${jakarta.variable}`}>
      <div className="xv-shell">
        <section className="xv-left" aria-label="About Xorvia">
          <MountainArt />
          <Link href="/" className="xv-brand" aria-label="Xorvia home">
            <Image src="/images/logo-mark.png" alt="" width={46} height={43} priority style={{ width: 46, height: "auto" }} />
            <span className="xv-brand-name">Xorvia</span>
          </Link>
          <div className="xv-left-body">
            <h2 className="xv-headline">{headline}</h2>
            <p className="xv-lead">{lead}</p>
            <ul className="xv-features">
              {FEATURES.map((feature) => (
                <li className="xv-feature" key={feature.label}>
                  <span className="xv-feature-icon">{feature.icon}</span>
                  <span>
                    {feature.label}
                    <small>{feature.hint}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="xv-right" aria-label={ariaLabel}>
          <div className="xv-curve-b" aria-hidden />
          <div className="xv-curve-a" aria-hidden />
          <div className="xv-form-col">{children}</div>
        </section>
      </div>
    </main>
  )
}
