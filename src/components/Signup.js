"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"
import { useRouter, useSearchParams } from "next/navigation"
import { signup } from "../lib/actions/auth"
import { apiMessage, formatCurrency } from "../lib/format"
import { useCurrency } from "../lib/useCurrency"
import { beginCheckout } from "../lib/billing"
import GoogleSignInButton from "./GoogleSignInButton"

const ACCOUNT_PLANS = [
  { code: "FREE", name: "Free", price: 0, description: "Explore the platform" },
  { code: "STARTER", name: "Starter", price: 39, description: "Build a complete startup plan" },
  { code: "PRO", name: "Pro", price: 99, description: "Advanced tools for growing teams" },
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const REQUIREMENTS = [
  { id: "len", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { id: "num", label: "One number", test: (p) => /\d/.test(p) },
  { id: "special", label: "One special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
]

// ─── Styles ──────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; min-height: 100%; }

  :root {
    --xv-ink: #0e0a24;
    --xv-ink-2: #6b6785;
    --xv-field: #f6f5fb;
    --xv-field-line: #dcd8ee;
    --xv-brand: #4a6cf7;
    --xv-brand-2: #9d6cff;
    --xv-link: #4a6cf7;
    --xv-error: #d6336c;
    --xv-ok: #16a34a;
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

  /* ── Page: full screen ── */
  .xv-page {
    min-height: 100vh; min-height: 100dvh; width: 100%;
    display: flex; align-items: stretch; justify-content: stretch;
    padding: 0;
    font-family: var(--xv-font);
    background: #eef2ff;
  }

  .xv-shell {
    width: 100%; max-width: none;
    min-height: 100vh; min-height: 100dvh;
    display: grid; grid-template-columns: minmax(0, 1fr);
    overflow: hidden;
    background: #fcfcff;
    animation: cardReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @media (min-width: 960px) {
    .xv-shell {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
      min-height: max(100dvh, 700px);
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
    .xv-left { padding: clamp(2rem, 5vh, 3.5rem) clamp(2.5rem, 5vw, 5rem); }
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
    text-decoration: none; color: #fff; align-self: flex-start;
  }
  .xv-brand img { width: 46px; height: 46px; object-fit: contain; display: block; }
  .xv-brand-name { font-size: 2.1rem; font-weight: 700; letter-spacing: -0.02em; line-height: 1; }

  .xv-headline {
    margin: 0 0 1rem;
    font-size: clamp(1.9rem, 3.6vw, 3.6rem);
    font-weight: 700; line-height: 1.12; letter-spacing: -0.025em;
  }
  .xv-lead {
    margin: 0 0 2.25rem; max-width: 34rem;
    font-size: 1.1rem; line-height: 1.6;     color: #c7d2fe;
  }

  .xv-features { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1rem; }
  .xv-feature { display: flex; align-items: center; gap: 1rem; font-size: 1.05rem; font-weight: 500; }
  .xv-feature-icon {
    width: 50px; height: 50px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    border-radius: 0.8rem; color: #c7d2fe;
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
  @media (min-width: 960px) { .xv-right { padding: 3rem clamp(2rem, 4vw, 3.5rem); } }

  .xv-curve-a, .xv-curve-b { position: absolute; border-radius: 50%; pointer-events: none; }
  .xv-curve-a {
    top: -150px; right: -160px; width: 380px; height: 380px;
    background: linear-gradient(135deg, #eef2ff 0%, #f8f7ff 70%, rgba(252,252,255,0) 100%);
  }
  .xv-curve-b {
    top: -210px; right: -90px; width: 400px; height: 400px;
    background: linear-gradient(160deg, #dbe4ff 0%, rgba(237,233,254,0) 70%);
    opacity: 0.8;
  }

  .xv-form-col { position: relative; width: 100%; max-width: 44rem; }

  .xv-head { display: flex; align-items: center; gap: 1.1rem; margin-bottom: 2rem; }
  .xv-head-icon {
    width: 58px; height: 58px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    border-radius: 1rem; color: var(--xv-brand);
    background: #efe9ff;
  }
  .xv-title {
    margin: 0;
    font-size: clamp(1.7rem, 3vw, 2.4rem);
    font-weight: 800; letter-spacing: -0.03em; line-height: 1.15;
    color: var(--xv-ink);
  }
  .xv-subtitle { margin: 0.3rem 0 0; font-size: 1.05rem; color: var(--xv-ink-2); }

  /* ── Fields ── */
  .xv-grid2 {
    display: grid; grid-template-columns: minmax(0, 1fr);
    gap: 1.25rem 1.5rem;
  }
  @media (min-width: 640px) { .xv-grid2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }

  .xv-field { display: flex; flex-direction: column; gap: 0.55rem; }
  .xv-label {
    display: inline-flex; align-items: center; gap: 0.6rem;
    font-size: 0.95rem; font-weight: 600; color: var(--xv-ink);
  }
  .xv-label svg { flex-shrink: 0; }

  .xv-input-wrap { position: relative; }
  .xv-input-icon {
    position: absolute; left: 1rem; top: 50%; transform: translateY(-50%);
    color: #8c88a6; line-height: 0; pointer-events: none;
    transition: color 0.2s;
  }
  .xv-input-wrap:focus-within .xv-input-icon { color: var(--xv-brand-2); }
  .xv-input {
    width: 100%; height: 3.4rem;
    padding: 0 1rem 0 3rem;
    border: 1.5px solid var(--xv-field-line);
    border-radius: 0.95rem;
    background: var(--xv-field);
    color: var(--xv-ink);
    font-family: var(--xv-font); font-size: 0.95rem;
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
  .xv-input--pr { padding-right: 3.2rem; }
  .xv-error { margin: 0; font-size: 0.82rem; color: var(--xv-error); }

  .xv-eye {
    position: absolute; right: 0.5rem; top: 50%; transform: translateY(-50%);
    width: 2.4rem; height: 2.4rem;
    display: flex; align-items: center; justify-content: center;
    border: none; border-radius: 0.6rem; background: none; cursor: pointer;
    color: #5a5675;
    transition: background 0.15s, color 0.15s;
  }
  .xv-eye:hover { background: rgba(74, 108, 247, 0.08); color: var(--xv-link); }

  /* ── Requirements ── */
  .xv-reqs {
    list-style: none; margin: 1rem 0 0; padding: 0 0 0 0.25rem;
    display: flex; flex-direction: column; gap: 0.3rem;
  }
  .xv-req {
    display: flex; align-items: center; gap: 0.6rem;
    font-size: 0.9rem; color: #8c88a6;
    transition: color 0.2s;
  }
  .xv-req svg { flex-shrink: 0; transition: color 0.2s; }
  .xv-req--ok { color: #3f3b57; }
  .xv-req--ok svg { color: var(--xv-ok); }

  /* ── Submit ── */
  .xv-submit {
    width: 100%; height: 3.6rem; margin-top: 1.5rem;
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

  /* ── Divider + OAuth ── */
  .xv-divider {
    display: flex; align-items: center; gap: 1rem;
    margin: 1.75rem 0 1.4rem;
    font-size: 0.95rem; font-weight: 500; color: #5e5a78;
  }
  .xv-divider-line { flex: 1; height: 1px; background: var(--xv-field-line); }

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

  .xv-footer { margin: 1.9rem 0 0; text-align: center; font-size: 1rem; color: var(--xv-ink-2); }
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

const UserIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...line}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7" />
  </svg>
)

const UserPlusIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" {...line}>
    <circle cx="9.5" cy="8" r="3.8" />
    <path d="M2.5 20.5c0-3.8 3.1-6.2 7-6.2 1.2 0 2.3.2 3.3.7" />
    <line x1="18" y1="14" x2="18" y2="21" />
    <line x1="14.5" y1="17.5" x2="21.5" y2="17.5" />
  </svg>
)

const MailIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...line}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
)

const LockIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...line}>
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

const SmallCheck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...line} strokeWidth="2.6">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

export const GoogleIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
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

    <path
      d="M120 360 L230 300 L300 322 L390 250 L440 280 L520 200 L585 150 L640 105 L690 150 L725 138 L760 165 L760 460 L120 460 Z"
      fill="url(#xvMtnBack)"
    />
    <path d="M640 105 L690 150 L668 215 L630 190 L612 140 Z" fill="#e4d4ff" opacity="0.55" />
    <path d="M640 105 L612 140 L585 150 L598 205 L630 190 Z" fill="#9a73ff" opacity="0.6" />
    <path d="M585 150 L598 205 L560 250 L520 200 Z" fill="#7c58f0" opacity="0.5" />
    <path d="M520 200 L560 250 L530 292 L490 240 Z" fill="#c9b0ff" opacity="0.32" />
    <path d="M390 250 L440 280 L410 322 L360 292 Z" fill="#a888ff" opacity="0.3" />
    <path d="M690 150 L725 138 L735 200 L700 230 L668 215 Z" fill="#6d46e8" opacity="0.55" />
    <path d="M585 150 L640 105 L690 150" fill="none" stroke="#f1e8ff" strokeOpacity="0.75" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M390 250 L440 280 L520 200" fill="none" stroke="#d9c8ff" strokeOpacity="0.45" strokeWidth="1.2" strokeLinejoin="round" />

    <path
      d="M60 385 L160 345 L250 372 L340 335 L430 362 L520 320 L610 350 L700 300 L760 320 L760 460 L60 460 Z"
      fill="url(#xvMtnFront)"
    />
    <path
      d="M160 345 L250 372 M340 335 L430 362 M520 320 L610 350 M610 350 L700 300"
      fill="none" stroke="#b79bff" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round"
    />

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
export default function SignupPage() {
  const currency = useCurrency();
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState("FREE")
  const [savingPlan, setSavingPlan] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState({})
  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const confirmRef = useRef(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const googleSignup = searchParams.get("googlePlan") === "1"

  useEffect(() => {
    if (!googleSignup) nameRef.current?.focus()
  }, [googleSignup])

  const reqState = REQUIREMENTS.map((r) => ({ ...r, ok: r.test(password) }))
  const allReqsMet = reqState.every((r) => r.ok)

  function clearError(key) {
    setErrors((p) => (p[key] ? { ...p, [key]: undefined } : p))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (loading || success) return

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const next = {}
    if (!trimmedName) next.name = "Enter your full name"
    if (!EMAIL_RE.test(trimmedEmail)) next.email = "Enter a valid email address"
    if (!password) next.password = "Create a password"
    else if (!allReqsMet) next.password = "Password doesn't meet all requirements"
    if (!confirm) next.confirm = "Confirm your password"
    else if (confirm !== password) next.confirm = "Passwords do not match"
    setErrors(next)

    if (next.name) return nameRef.current?.focus()
    if (next.email) return emailRef.current?.focus()
    if (next.password) return passwordRef.current?.focus()
    if (next.confirm) return confirmRef.current?.focus()

    setLoading(true)
    let res
    try {
      res = await signup(trimmedName, trimmedEmail, password)
    } catch (err) {
      res = { success: false, message: err?.message }
    }
    setLoading(false)

    if (res?.success) {
      setSuccess(true)
      return
    }
    toast.error(res?.message || "Signup failed")
  }

  async function continueWithPlan() {
    if (savingPlan) return
    setSavingPlan(true)
    try {
      if (selectedPlan === "FREE") {
        router.push("/main")
      } else {
        await beginCheckout(selectedPlan)
      }
    } catch (error) {
      toast.error(apiMessage(error, "Could not save your plan"))
    } finally {
      setSavingPlan(false)
    }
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
                Create your account and start managing projects, collaborating
                with your team, and growing your business with Xorvia.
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
          <section className="xv-right" aria-label="Create account">
            <div className="xv-curve-b" aria-hidden />
            <div className="xv-curve-a" aria-hidden />

            <div className="xv-form-col">
              <div className="xv-head">
                <div className="xv-head-icon" aria-hidden>
                  <UserPlusIcon />
                </div>
                <div>
                  <h1 className="xv-title">Create Your Account</h1>
                  <p className="xv-subtitle">Join Xorvia and get started in minutes.</p>
                </div>
              </div>

              {success || googleSignup ? (
                <div
                  className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="signup-plan-title"
                >
                  <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
                    <div className="text-center">
                      <h2 id="signup-plan-title" className="text-2xl font-bold text-slate-900">
                        {googleSignup
                          ? "Welcome to Xorvia — choose your plan"
                          : "Account created — choose your plan"}
                      </h2>
                      <p className="mt-2 text-sm text-slate-500">
                        Select a plan to continue. You can change it later in Billing settings.
                      </p>
                    </div>
                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      {ACCOUNT_PLANS.map((plan) => (
                        <button
                          key={plan.code}
                          type="button"
                          aria-pressed={selectedPlan === plan.code}
                          onClick={() => setSelectedPlan(plan.code)}
                          className={`rounded-xl border p-4 text-left transition ${
                            selectedPlan === plan.code
                              ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600"
                              : "border-slate-200 hover:border-indigo-400"
                          }`}
                        >
                          <span className="block font-bold text-slate-900">{plan.name}</span>
                          <span className="mt-1 block text-xl font-bold text-indigo-700">{formatCurrency(plan.price, "USD", currency)}<span className="text-sm font-medium text-slate-500">/month</span></span>
                          <span className="mt-2 block text-sm text-slate-500">{plan.description}</span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={continueWithPlan}
                      disabled={savingPlan}
                      data-currency={currency}
                      className="mt-6 w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingPlan ? (selectedPlan === "FREE" ? "Continuing..." : "Opening secure checkout...") : `${selectedPlan === "FREE" ? "Continue with" : "Pay for"} ${ACCOUNT_PLANS.find((plan) => plan.code === selectedPlan)?.name}`}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="xv-grid2">
                      {/* Full name */}
                      <div className="xv-field">
                        <label className="xv-label" htmlFor="xv-name">
                          <UserIcon />
                          Full Name
                        </label>
                        <div className="xv-input-wrap">
                          <span className="xv-input-icon"><UserIcon size={19} /></span>
                          <input
                            ref={nameRef}
                            id="xv-name"
                            className="xv-input"
                            type="text"
                            placeholder="Enter your full name"
                            autoComplete="name"
                            required
                            value={name}
                            aria-invalid={!!errors.name}
                            aria-describedby={errors.name ? "xv-name-err" : undefined}
                            onChange={(e) => {
                              setName(e.target.value)
                              clearError("name")
                            }}
                          />
                        </div>
                        {errors.name && (
                          <p className="xv-error" id="xv-name-err" role="alert">{errors.name}</p>
                        )}
                      </div>

                      {/* Email */}
                      <div className="xv-field">
                        <label className="xv-label" htmlFor="xv-email">
                          <MailIcon />
                          Email Address
                        </label>
                        <div className="xv-input-wrap">
                          <span className="xv-input-icon"><MailIcon size={19} /></span>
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
                              clearError("email")
                            }}
                          />
                        </div>
                        {errors.email && (
                          <p className="xv-error" id="xv-email-err" role="alert">{errors.email}</p>
                        )}
                      </div>

                      {/* Password */}
                      <div className="xv-field">
                        <label className="xv-label" htmlFor="xv-password">
                          <LockIcon />
                          Password
                        </label>
                        <div className="xv-input-wrap">
                          <span className="xv-input-icon"><LockIcon size={19} /></span>
                          <input
                            ref={passwordRef}
                            id="xv-password"
                            className="xv-input xv-input--pr"
                            type={showPassword ? "text" : "password"}
                            placeholder="Create a password"
                            autoComplete="new-password"
                            required
                            value={password}
                            aria-invalid={!!errors.password}
                            aria-describedby={errors.password ? "xv-password-err" : "xv-reqs"}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              clearError("password")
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
                          <p className="xv-error" id="xv-password-err" role="alert">{errors.password}</p>
                        )}
                      </div>

                      {/* Confirm password */}
                      <div className="xv-field">
                        <label className="xv-label" htmlFor="xv-confirm">
                          <LockIcon />
                          Confirm Password
                        </label>
                        <div className="xv-input-wrap">
                          <span className="xv-input-icon"><LockIcon size={19} /></span>
                          <input
                            ref={confirmRef}
                            id="xv-confirm"
                            className="xv-input xv-input--pr"
                            type={showConfirm ? "text" : "password"}
                            placeholder="Confirm your password"
                            autoComplete="new-password"
                            required
                            value={confirm}
                            aria-invalid={!!errors.confirm}
                            aria-describedby={errors.confirm ? "xv-confirm-err" : undefined}
                            onChange={(e) => {
                              setConfirm(e.target.value)
                              clearError("confirm")
                            }}
                          />
                          <button
                            type="button"
                            className="xv-eye"
                            onClick={() => setShowConfirm((s) => !s)}
                            aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                            aria-pressed={showConfirm}
                          >
                            <EyeIcon open={showConfirm} />
                          </button>
                        </div>
                        {errors.confirm && (
                          <p className="xv-error" id="xv-confirm-err" role="alert">{errors.confirm}</p>
                        )}
                      </div>
                    </div>

                    {/* Password requirements */}
                    <ul className="xv-reqs" id="xv-reqs" aria-label="Password requirements">
                      {reqState.map((r) => (
                        <li key={r.id} className={`xv-req${r.ok ? " xv-req--ok" : ""}`}>
                          <SmallCheck />
                          <span>
                            {r.label}
                            <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
                              {r.ok ? " (met)" : " (not met)"}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="submit"
                      className="xv-submit"
                      disabled={loading}
                      aria-busy={loading}
                    >
                      {loading ? (
                        <>
                          <span className="xv-spinner" aria-hidden />
                          Creating account…
                        </>
                      ) : (
                        <>
                          Create Account
                          <ArrowIcon />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="xv-divider" aria-hidden>
                    <span className="xv-divider-line" />
                    Or sign up with
                    <span className="xv-divider-line" />
                  </div>

                  <div className="xv-oauth">
                    <GoogleSignInButton disabled={loading || success} label="Sign up with Google" />
                  </div>

                  <p className="xv-footer">
                    Already have an account?
                    <Link href="/auth/Login">Log In</Link>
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
