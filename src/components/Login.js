"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { login } from "../lib/actions/auth"
import { api } from "../lib/api"
import { ACTIVE_STARTUP_KEY } from "../lib/format"
import GoogleSignInButton from "./GoogleSignInButton"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// ─── Styles ──────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  :root {
    --xv-ink: #0e0a24;
    --xv-ink-2: #6b6785;
    --xv-field: #f6f5fb;
    --xv-field-line: #dcd8ee;
    --xv-brand: #4a6cf7;
    --xv-brand-2: #9d6cff;
    --xv-link: #4a6cf7;
    --xv-error: #d6336c;
    --xv-font: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  }

  @keyframes cardReveal {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes spinLoader { to { transform: rotate(360deg); } }
  @keyframes successPop {
    0%   { transform: scale(0.85); opacity: 0; }
    60%  { transform: scale(1.06); }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes glowPulse {
    0%,100% { opacity: 0.75; }
    50%     { opacity: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  /* ── Page ── */
  html, body { margin: 0; padding: 0; min-height: 100%; }

  .xv-page {
    min-height: 100vh; min-height: 100dvh; width: 100%;
    display: flex; align-items: stretch; justify-content: stretch;
    padding: 0;
    font-family: var(--xv-font);
    background:
      radial-gradient(60% 50% at 8% 0%, #dbe4ff 0%, transparent 70%),
      radial-gradient(60% 55% at 100% 100%, #ede9fe 0%, transparent 70%),
      linear-gradient(135deg, #dbe4ff 0%, #eef2ff 50%, #ede9fe 100%);
  }

  /* ── Card shell ── */
  .xv-shell {
    width: 100%; max-width: none;
    min-height: 100vh; min-height: 100dvh;
    display: grid; grid-template-columns: minmax(0, 1fr);
    border-radius: 0;
    overflow: hidden;
    background: #fcfcff;
    box-shadow:
      0 40px 90px -30px rgba(52, 28, 140, 0.55),
      0 0 0 1px rgba(255,255,255,0.4) inset;
    animation: cardReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @media (min-width: 960px) {
    .xv-shell {
      grid-template-columns: minmax(0, 1.04fr) minmax(0, 1fr);
      min-height: max(100dvh, 640px);
    }
  }

  /* ── Left: brand panel ── */
  .xv-left {
    position: relative; overflow: hidden; isolation: isolate;
    display: flex; flex-direction: column;
    padding: 2rem 1.5rem 15rem;
    color: #fff;
    background:
      radial-gradient(90% 60% at 95% 100%, rgba(157, 108, 255, 0.35), transparent 65%),
      linear-gradient(160deg, #090a0f 0%, #111827 55%, #3d5ee8 100%);
  }
  @media (min-width: 960px) {
    .xv-left {
      padding: clamp(2rem, 5vh, 3.5rem) clamp(2.5rem, 5vw, 5rem);
    }
  }
  .xv-left-body { margin: auto 0; padding-top: 2.5rem; }

  .xv-art {
    position: absolute; left: 0; right: 0; bottom: 0;
    width: 100%; height: 56%;
    z-index: -1; pointer-events: none;
  }
  .xv-art-glow { animation: glowPulse 7s ease-in-out infinite; }

  .xv-brand {
    display: inline-flex; align-items: center; gap: 0.7rem;
    text-decoration: none; color: #fff;
  }
  .xv-brand img { width: 46px; height: 46px; object-fit: contain; display: block; }
  .xv-brand-name {
    font-size: 2.1rem; font-weight: 700; letter-spacing: -0.02em; line-height: 1;
  }

  .xv-headline {
    margin: 0 0 1rem;
    font-size: clamp(1.9rem, 3.6vw, 3.6rem);
    font-weight: 700; line-height: 1.12; letter-spacing: -0.025em;
  }
  .xv-lead {
    margin: 0 0 2.25rem; max-width: 30rem;
    font-size: 1.1rem; line-height: 1.55;
    color: #c7d2fe;
  }

  .xv-features { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1rem; }
  .xv-feature { display: flex; align-items: center; gap: 1rem; font-size: 1.05rem; font-weight: 500; }
  .xv-feature-icon {
    width: 50px; height: 50px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    border-radius: 0.8rem;
    color: #c7d2fe;
    background: rgba(74, 108, 247, 0.22);
    border: 1px solid rgba(124, 108, 255, 0.22);
  }

  /* ── Right: form panel ── */
  .xv-right {
    position: relative; overflow: hidden;
    display: flex; align-items: center; justify-content: center;
    padding: 2.5rem 1.5rem 2.75rem;
    background: #fcfcff;
  }
  @media (min-width: 960px) { .xv-right { padding: 3rem 3.5rem; } }

  .xv-curve-a, .xv-curve-b {
    position: absolute; border-radius: 50%; pointer-events: none;
  }
  .xv-curve-a {
    top: -150px; right: -160px; width: 380px; height: 380px;
    background: linear-gradient(135deg, #eef2ff 0%, #f8f7ff 70%, rgba(252,252,255,0) 100%);
  }
  .xv-curve-b {
    top: -210px; right: -90px; width: 400px; height: 400px;
    background: linear-gradient(160deg, #dbe4ff 0%, rgba(237,233,254,0) 70%);
    opacity: 0.8;
  }

  .xv-form-col { position: relative; width: 100%; max-width: 37rem; }

  .xv-title {
    margin: 0 0 0.5rem; text-align: center;
    font-size: clamp(1.75rem, 3.6vw, 2.4rem);
    font-weight: 800; letter-spacing: -0.03em; line-height: 1.15;
    color: var(--xv-ink);
  }
  .xv-subtitle {
    margin: 0 0 2.25rem; text-align: center;
    font-size: 1.05rem; color: var(--xv-ink-2);
  }

  /* ── Fields ── */
  .xv-fields { display: flex; flex-direction: column; gap: 1.25rem; }
  .xv-field { display: flex; flex-direction: column; gap: 0.55rem; }
  .xv-label-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
  .xv-label {
    display: inline-flex; align-items: center; gap: 0.7rem;
    font-size: 0.98rem; font-weight: 600; color: var(--xv-ink);
  }
  .xv-label svg { flex-shrink: 0; }

  .xv-input-wrap { position: relative; }
  .xv-input {
    width: 100%; height: 3.5rem;
    padding: 0 1.1rem;
    border: 1.5px solid var(--xv-field-line);
    border-radius: 0.95rem;
    background: var(--xv-field);
    color: var(--xv-ink);
    font-family: var(--xv-font); font-size: 1rem;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
    -webkit-appearance: none; appearance: none;
  }
  .xv-input::placeholder { color: #8c88a6; }
  .xv-input:hover { border-color: #c4bde6; }
  .xv-input:focus {
    border-color: var(--xv-brand-2);
    background: #fff;
    box-shadow: 0 0 0 4px rgba(74, 108, 247, 0.14);
  }
  .xv-input[aria-invalid="true"] { border-color: var(--xv-error); }
  .xv-input[aria-invalid="true"]:focus { box-shadow: 0 0 0 4px rgba(214, 51, 108, 0.14); }
  .xv-input:-webkit-autofill,
  .xv-input:-webkit-autofill:hover,
  .xv-input:-webkit-autofill:focus {
    -webkit-text-fill-color: var(--xv-ink);
    -webkit-box-shadow: 0 0 0 1000px #efeaff inset;
    caret-color: var(--xv-ink);
  }
  .xv-input--pr { padding-right: 3.4rem; }
  .xv-error { margin: 0; font-size: 0.82rem; color: var(--xv-error); }

  .xv-eye {
    position: absolute; right: 0.55rem; top: 50%; transform: translateY(-50%);
    width: 2.4rem; height: 2.4rem;
    display: flex; align-items: center; justify-content: center;
    border: none; border-radius: 0.6rem; background: none; cursor: pointer;
    color: #5a5675;
    transition: background 0.15s, color 0.15s;
  }
  .xv-eye:hover { background: rgba(74, 108, 247, 0.08); color: var(--xv-link); }

  .xv-forgot {
    border: none; background: none; padding: 0.2rem 0; cursor: pointer;
    font-family: var(--xv-font); font-size: 0.95rem; font-weight: 600;
    color: var(--xv-link);
  }
  .xv-forgot:hover { text-decoration: underline; }

  /* ── Submit ── */
  .xv-submit {
    width: 100%; height: 3.6rem; margin-top: 1.75rem;
    display: flex; align-items: center; justify-content: center; gap: 0.6rem;
    border: none; border-radius: 1rem; cursor: pointer;
    font-family: var(--xv-font); font-size: 1.15rem; font-weight: 700;
    color: #fff;
    background: linear-gradient(90deg, var(--xv-brand) 0%, var(--xv-brand-2) 100%);
    box-shadow: 0 14px 30px -12px rgba(74, 108, 247, 0.6);
    transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
  }
  .xv-submit:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 18px 36px -12px rgba(74, 108, 247, 0.7);
    filter: brightness(1.06);
  }
  .xv-submit:active:not(:disabled) { transform: translateY(0); }
  .xv-submit:disabled { opacity: 0.75; cursor: not-allowed; }
  .xv-arrow { transition: transform 0.25s ease; }
  .xv-submit:hover:not(:disabled) .xv-arrow { transform: translateX(4px); }
  .xv-spinner {
    width: 20px; height: 20px;
    border: 2.5px solid rgba(255,255,255,0.35); border-top-color: #fff;
    border-radius: 50%;
    animation: spinLoader 0.75s linear infinite;
  }

  /* ── Divider ── */
  .xv-divider {
    display: flex; align-items: center; gap: 1rem;
    margin: 1.9rem 0 1.5rem;
    font-size: 0.95rem; font-weight: 500; color: #5e5a78;
  }
  .xv-divider-line { flex: 1; height: 1px; background: var(--xv-field-line); }

  /* ── OAuth ── */
  .xv-oauth { display: grid; grid-template-columns: 1fr; gap: 1rem; }
  .xv-oauth-btn {
    height: 3.5rem;
    display: flex; align-items: center; justify-content: center; gap: 0.7rem;
    border: 1.5px solid var(--xv-field-line); border-radius: 1rem;
    background: #fff; cursor: pointer;
    font-family: var(--xv-font); font-size: 1rem; font-weight: 600; color: var(--xv-ink);
    transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
    text-decoration: none;
  }
  .xv-oauth-btn:hover {
    border-color: #c7d2fe;
    box-shadow: 0 10px 24px -14px rgba(74, 108, 247, 0.5);
    transform: translateY(-1px);
  }

  /* ── Footer ── */
  .xv-footer {
    margin: 2rem 0 0; text-align: center;
    font-size: 1rem; color: var(--xv-ink-2);
  }
  .xv-footer a { margin-left: 0.5rem; font-weight: 700; color: var(--xv-link); text-decoration: none; }
  .xv-footer a:hover { text-decoration: underline; }

  /* ── Success ── */
  .xv-success {
    display: flex; flex-direction: column; align-items: center; gap: 1rem;
    padding: 3rem 0;
    animation: successPop 0.5s ease both;
  }
  .xv-success-icon {
    width: 64px; height: 64px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: #efe9ff; border: 2px solid #cdbdfa;
  }
  .xv-success-text { margin: 0; font-size: 1.05rem; font-weight: 600; color: var(--xv-link); }

  /* ── Keyboard focus ── */
  .xv-page a:focus-visible,
  .xv-page button:focus-visible {
    outline: 2px solid var(--xv-brand-2);
    outline-offset: 2px;
    border-radius: 0.5rem;
  }
  .xv-left a:focus-visible { outline-color: #c7d2fe; }
`

// ─── Icons ───────────────────────────────────────────────────────────────────
const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
}

const MailIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...line}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
)

const LockIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...line}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </svg>
)

const EyeIcon = ({ open }) =>
  open ? (
    <svg width="22" height="22" viewBox="0 0 24 24" {...line}>
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="22" height="22" viewBox="0 0 24 24" {...line}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )

const ArrowIcon = () => (
  <svg className="xv-arrow" width="20" height="20" viewBox="0 0 24 24" {...line} strokeWidth="2.4">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

const CheckIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#4a6cf7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

export const GitHubIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="#0e0a24" aria-hidden>
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
  </svg>
)

const BoltIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M13.5 2L5 13.2h6.2L10 22l9-12.2h-6.3L13.5 2z" />
  </svg>
)

const UsersIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <circle cx="12" cy="8" r="3.2" />
    <circle cx="5.5" cy="9.5" r="2.3" />
    <circle cx="18.5" cy="9.5" r="2.3" />
    <path d="M6.5 19c0-3.1 2.4-5.2 5.5-5.2s5.5 2.1 5.5 5.2v.5h-11V19z" />
    <path d="M1.5 18.5c0-2.2 1.6-3.8 4-3.8.6 0 1.1.1 1.6.3-.9.9-1.5 2.1-1.6 3.5H1.5z" />
    <path d="M22.5 18.5c0-2.2-1.6-3.8-4-3.8-.6 0-1.1.1-1.6.3.9.9 1.5 2.1 1.6 3.5h4z" />
  </svg>
)

const BarsIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <rect x="3.5" y="12" width="4.5" height="9" rx="1" />
    <rect x="9.75" y="7" width="4.5" height="14" rx="1" />
    <rect x="16" y="3" width="4.5" height="18" rx="1" />
  </svg>
)

const ShieldCheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" {...line}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="8.5 12 11 14.5 15.5 9.5" />
  </svg>
)

// ─── Mountain artwork (left panel) ───────────────────────────────────────────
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

    {/* back range */}
    <path
      d="M120 360 L230 300 L300 322 L390 250 L440 280 L520 200 L585 150 L640 105 L690 150 L725 138 L760 165 L760 460 L120 460 Z"
      fill="url(#xvMtnBack)"
    />
    {/* lit facets */}
    <path d="M640 105 L690 150 L668 215 L630 190 L612 140 Z" fill="#e4d4ff" opacity="0.55" />
    <path d="M640 105 L612 140 L585 150 L598 205 L630 190 Z" fill="#9a73ff" opacity="0.6" />
    <path d="M585 150 L598 205 L560 250 L520 200 Z" fill="#7c58f0" opacity="0.5" />
    <path d="M520 200 L560 250 L530 292 L490 240 Z" fill="#c9b0ff" opacity="0.32" />
    <path d="M390 250 L440 280 L410 322 L360 292 Z" fill="#a888ff" opacity="0.3" />
    <path d="M690 150 L725 138 L735 200 L700 230 L668 215 Z" fill="#6d46e8" opacity="0.55" />
    <path d="M585 150 L640 105 L690 150" fill="none" stroke="#f1e8ff" strokeOpacity="0.75" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M390 250 L440 280 L520 200" fill="none" stroke="#d9c8ff" strokeOpacity="0.45" strokeWidth="1.2" strokeLinejoin="round" />

    {/* mid ridge */}
    <path
      d="M60 385 L160 345 L250 372 L340 335 L430 362 L520 320 L610 350 L700 300 L760 320 L760 460 L60 460 Z"
      fill="url(#xvMtnFront)"
    />
    <path
      d="M160 345 L250 372 M340 335 L430 362 M520 320 L610 350 M610 350 L700 300"
      fill="none" stroke="#b79bff" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round"
    />

    {/* waves */}
    <path
      d="M0 395 C110 345 240 338 360 372 C480 406 620 420 760 392 L760 460 L0 460 Z"
      fill="#110930" opacity="0.96"
    />
    <path
      d="M0 395 C110 345 240 338 360 372 C480 406 620 420 760 392"
      fill="none" stroke="url(#xvWaveLine)" strokeWidth="5" filter="url(#xvBlur)"
    />
    <path
      d="M0 395 C110 345 240 338 360 372 C480 406 620 420 760 392"
      fill="none" stroke="url(#xvWaveLine)" strokeWidth="2.2" strokeLinecap="round"
    />
    <path
      d="M0 432 C140 408 300 402 430 426 C540 446 660 440 760 426 L760 460 L0 460 Z"
      fill="#0b0622" opacity="0.95"
    />
    <path
      d="M0 432 C140 408 300 402 430 426 C540 446 660 440 760 426"
      fill="none" stroke="#7a4cf5" strokeOpacity="0.55" strokeWidth="1.5"
    />
  </svg>
)

const FEATURES = [
  { icon: <BoltIcon />, label: "Boost Productivity" },
  { icon: <UsersIcon />, label: "Team Collaboration" },
  { icon: <BarsIcon />, label: "Real-time Insights" },
  { icon: <ShieldCheckIcon />, label: "Secure & Reliable" },
]

// ─── Page ────────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState({})
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const router = useRouter()

  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (loading) return

    const trimmed = email.trim()
    const nextErrors = {}
    if (!EMAIL_RE.test(trimmed)) nextErrors.email = "Enter a valid email address"
    if (!password) nextErrors.password = "Enter your password"
    setErrors(nextErrors)
    if (nextErrors.email) return emailRef.current?.focus()
    if (nextErrors.password) return passwordRef.current?.focus()

    setLoading(true)

    let res
    try {
      res = await login(trimmed, password)
    } catch (err) {
      res = { success: false, message: err?.message }
    }

    if (res?.success !== true) {
      setLoading(false)
      toast.error(res?.message || "Login failed")
      return
    }

    setSuccess(true)
    setLoading(false)

    // Existing startup → app overview, otherwise → /main
    let target = "/main"
    try {
      const startups = await api.get("/startup")
      const list = Array.isArray(startups.data) ? startups.data : []
      if (list.length > 0) {
        const latest = [...list].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        )[0]
        localStorage.setItem(ACTIVE_STARTUP_KEY, latest.id)
        target = "/app/Overview"
      }
    } catch {
      toast.error("Signed in, but your workspace could not be loaded yet.");
      target = "/main"
    }
    router.push(target)
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <main className="xv-page">
        <div className="xv-shell">
          {/* ── Left: brand panel ── */}
          <section className="xv-left" aria-label="About Xorvia">
            <MountainArt />

            <Link href="/" className="xv-brand" aria-label="Xorvia home">
              <Image
                src="/images/logo.png"
                alt=""
                width={46}
                height={46}
                priority
                style={{ objectFit: "contain" }}
              />
              <span className="xv-brand-name">Xorvia</span>
            </Link>

            <div className="xv-left-body">
            <h2 className="xv-headline">
              All Your Work,
              <br />
              One Powerful Platform
            </h2>
            <p className="xv-lead">
              Manage projects, collaborate with your team, and grow your
              business with Xorvia.
            </p>

            <ul className="xv-features">
              {FEATURES.map((f) => (
                <li className="xv-feature" key={f.label}>
                  <span className="xv-feature-icon">{f.icon}</span>
                  {f.label}
                </li>
              ))}
            </ul>
            </div>
          </section>

          {/* ── Right: form ── */}
          <section className="xv-right" aria-label="Sign in">
            <div className="xv-curve-b" aria-hidden />
            <div className="xv-curve-a" aria-hidden />

            <div className="xv-form-col">
              <h1 className="xv-title">
                Welcome to Xorvia 
              </h1>
              <p className="xv-subtitle">Sign in to continue to your account</p>

              {success ? (
                <div className="xv-success" role="status" aria-live="polite">
                  <div className="xv-success-icon">
                    <CheckIcon />
                  </div>
                  <p className="xv-success-text">Signed in — redirecting…</p>
                </div>
              ) : (
                <>
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="xv-fields">
                      {/* Email */}
                      <div className="xv-field">
                        <label className="xv-label" htmlFor="xv-email">
                          <MailIcon />
                          Email Address
                        </label>
                        <input
                          ref={emailRef}
                          id="xv-email"
                          className="xv-input"
                          type="email"
                          placeholder="Enter your email"
                          autoComplete="email"
                          required
                          value={email}
                          aria-invalid={!!errors.email}
                          aria-describedby={errors.email ? "xv-email-err" : undefined}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            if (errors.email)
                              setErrors((p) => ({ ...p, email: undefined }))
                          }}
                        />
                        {errors.email && (
                          <p className="xv-error" id="xv-email-err" role="alert">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      {/* Password */}
                      <div className="xv-field">
                        <div className="xv-label-row">
                          <label className="xv-label" htmlFor="xv-password">
                            <LockIcon />
                            Password
                          </label>
                          <button
                            type="button"
                            className="xv-forgot"
                            onClick={() =>
                              toast.error("Password reset is not available")
                            }
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div className="xv-input-wrap">
                          <input
                            ref={passwordRef}
                            id="xv-password"
                            className="xv-input xv-input--pr"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            value={password}
                            aria-invalid={!!errors.password}
                            aria-describedby={errors.password ? "xv-password-err" : undefined}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              if (errors.password)
                                setErrors((p) => ({ ...p, password: undefined }))
                            }}
                          />
                          <button
                            type="button"
                            className="xv-eye"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            aria-pressed={showPassword}
                          >
                            <EyeIcon open={showPassword} />
                          </button>
                        </div>
                        {errors.password && (
                          <p className="xv-error" id="xv-password-err" role="alert">
                            {errors.password}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="xv-submit"
                      disabled={loading}
                      aria-busy={loading}
                    >
                      {loading ? (
                        <>
                          <span className="xv-spinner" aria-hidden />
                          Signing in…
                        </>
                      ) : (
                        <>
                          Log In
                          <ArrowIcon />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="xv-divider" aria-hidden>
                    <span className="xv-divider-line" />
                    Or continue with
                    <span className="xv-divider-line" />
                  </div>

                  <div className="xv-oauth">
                    <GoogleSignInButton disabled={loading} />
                  </div>

                  <p className="xv-footer">
                    Don&apos;t have an account?
                    <Link href="/auth/Signup">Create an account</Link>
                  </p>
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  )
}