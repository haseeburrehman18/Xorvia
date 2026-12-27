'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Sora, Inter, DM_Mono } from 'next/font/google';
import Footer from '../components/footer';
import Link from 'next/link';

const sora = Sora({
  subsets: ['latin'],
  weight: ['300', '400', '600', '700'],
  display: 'swap',
  variable: '--font-sora',
});
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  display: 'swap',
  variable: '--font-inter',
});
const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono',
});

const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BTN =
  'btn inline-flex items-center justify-center f-body font-semibold rounded-full cursor-pointer transition-all duration-[350ms] ease-[ease] relative overflow-hidden whitespace-nowrap';
const BTN_FILL =
  'btn-fill border border-transparent text-white bg-[#3d5ee8] shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-[#4a6cf7] hover:shadow-[0_4px_14px_rgba(74,108,247,0.35)]';
const BTN_GHOST =
  'btn-ghost border border-[rgb(var(--ink)/30%)] text-[rgb(var(--ink))] bg-transparent hover:border-[#4a6cf7] hover:bg-[#4a6cf7]/[0.08]';
const BTN_SM = 'text-[0.85rem] py-[0.6rem] px-[1.3rem]';
const BTN_LG =
  'text-[0.95rem] py-[0.85rem] px-[1.8rem] max-[480px]:py-[0.75rem] max-[480px]:px-[1.4rem] max-[480px]:text-[0.85rem]';

const NAV_LINKS = [
  ['#how', 'How it works'],
  ['#delivers', 'What you get'],
  ['#pricing', 'Pricing'],
  ['#faq', 'FAQ'],
];

const THEME_SCRIPT = `
(function () {
  var root = document.documentElement;
  try {
    var stored = window.localStorage.getItem('xorvia_theme');
    var theme = stored || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    if (theme === 'light') {
      root.classList.add('light');
      root.style.colorScheme = 'light';
    } else {
      root.style.colorScheme = 'dark';
    }
  } catch (e) {
    root.style.colorScheme = 'dark';
  }
})();
`;

const GLOBAL_CSS = `
:root {
  --bg: 9 10 15;
  --bg-alt: 14 17 26;
  --ink: 241 243 248;
  --label: 148 163 184;
  --accent-text: 111 137 255;
  --cta-mid: 22 30 68;
  --orb-c: 45 55 120;
}
html.light {
  --bg: 255 255 255;
  --bg-alt: 246 248 251;
  --ink: 15 23 42;
  --label: 71 85 105;
  --accent-text: 52 78 214;
  --cta-mid: 224 231 252;
  --orb-c: 190 200 240;
}
html {
  scroll-behavior: smooth;
  background: rgb(var(--bg));
}
body {
  background: rgb(var(--bg));
  color: rgb(var(--ink));
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
html.theme-ready body {
  transition: background-color 0.4s ease, color 0.4s ease;
}
button {
  font-family: inherit;
}

.f-display {
  font-family: var(--font-sora), system-ui, sans-serif;
}
.f-body {
  font-family: var(--font-inter), system-ui, sans-serif;
}
.f-mono {
  font-family: var(--font-mono), ui-monospace, monospace;
}

.ti-light {
  display: none !important;
}
html.light .ti-dark {
  display: none !important;
}
html.light .ti-light {
  display: inline-flex !important;
}

::selection {
  background: rgba(74, 108, 247, 0.4);
  color: rgb(var(--bg));
}
a:focus-visible,
button:focus-visible,
summary:focus-visible,
.btn:focus-visible {
  outline: 2px solid #4a6cf7;
  outline-offset: 3px;
  border-radius: 2px;
}

.cta-bg {
  background-image: linear-gradient(
    130deg,
    rgb(var(--bg)),
    rgb(var(--cta-mid)),
    rgb(var(--bg-alt)),
    rgb(var(--bg))
  );
}

.nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -2px;
  width: 0;
  height: 1px;
  background: #4a6cf7;
  transition: width 0.3s ease;
}
.nav-link:hover::after {
  width: 100%;
}

.btn-fill::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  transform: translateX(-120%);
  background: linear-gradient(
    110deg,
    transparent,
    rgba(255, 255, 255, 0.28),
    transparent
  );
}
.btn-fill:hover::after {
  transform: translateX(120%);
  transition: transform 0.8s ease;
}

.hero-item {
  opacity: 0;
}
.hero-content[data-revealed='true'] .hero-item {
  animation: heroIn 0.9s cubic-bezier(0.215, 0.61, 0.355, 1) both;
}
.hero-content[data-revealed='true'] .hero-item:nth-child(2) {
  animation-delay: 0.22s;
}
.hero-content[data-revealed='true'] .hero-item:nth-child(3) {
  animation-delay: 0.44s;
}
.hero-content[data-revealed='true'] .hero-item:nth-child(4) {
  animation-delay: 0.66s;
}
.hero-content[data-revealed='true'] .hero-item:nth-child(5) {
  animation-delay: 0.88s;
}
@keyframes heroIn {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.js-anim [data-item],
.js-anim [data-rise],
.js-anim .w {
  opacity: 0;
}

.preloader.is-exit {
  animation: preExit 0.6s ease forwards;
}
.preloader.is-exit .pre-logo {
  transform: scale(1.18);
  transition: transform 0.6s ease;
}
.pre-ring {
  border: 2px solid rgb(var(--ink) / 10%);
  border-top-color: #4a6cf7;
  border-right-color: #9d6cff;
  animation: preSpin 1.1s linear infinite;
}
.pre-glow {
  background: radial-gradient(circle, rgba(124, 108, 255, 0.38), transparent 70%);
  animation: prePulse 1.8s ease-in-out infinite;
}
.pre-mark {
  filter: drop-shadow(0 0 10px rgba(124, 108, 255, 0.45));
  animation: preMark 1.8s ease-in-out infinite;
}
.pre-bar {
  display: block;
  width: 160px;
  height: 2px;
  border-radius: 2px;
  overflow: hidden;
  background: rgb(var(--ink) / 12%);
}
.pre-bar-fill {
  display: block;
  height: 100%;
  width: 40%;
  background: linear-gradient(90deg, #4a6cf7, #9d6cff);
  box-shadow: 0 0 8px rgba(74, 108, 247, 0.5);
  animation: preSlide 1.2s ease-in-out infinite;
}
@keyframes preSpin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes prePulse {
  0%,
  100% {
    opacity: 0.5;
    transform: scale(0.9);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}
@keyframes preMark {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.07);
  }
}
@keyframes preSlide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(350%);
  }
}
@keyframes preExit {
  to {
    opacity: 0;
    visibility: hidden;
  }
}

.orb {
  will-change: transform;
}
.orb-a {
  animation: drift1 30s ease-in-out infinite;
}
.orb-b {
  animation: drift2 34s ease-in-out infinite;
}
.orb-c {
  animation: drift1 38s ease-in-out infinite;
}
@keyframes drift1 {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(60px, 40px);
  }
}
@keyframes drift2 {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(-50px, -40px);
  }
}

.marquee-track {
  will-change: transform;
  animation: marquee 40s linear infinite;
}
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}
@keyframes grad {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
  .hero-item,
  [data-item],
  [data-rise],
  .w,
  .quote-attr {
    opacity: 1 !important;
    transform: none !important;
  }
  .quote-rule {
    width: 80px !important;
  }
}

@media (max-width: 480px) {
  body {
    font-size: 16px;
  }
  .btn {
    min-height: 44px;
  }
  button,
  a,
  summary {
    min-height: 44px;
    touch-action: manipulation;
  }
  .orb {
    display: none !important;
  }
}

@media (max-width: 768px) {
  .btn {
    min-height: 40px;
  }
}
`;

function sampleWordPoints(word, count, family) {
  if (typeof document === 'undefined') return [];
  const canvas = document.createElement('canvas');
  const W = 1400;
  const H = 360;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.font = `700 240px ${family}, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, W / 2, H / 2 + 10);

  const data = ctx.getImageData(0, 0, W, H).data;
  const hits = [];
  for (let y = 0; y < H; y += 4) {
    for (let x = 0; x < W; x += 4) {
      if (data[(y * W + x) * 4 + 3] > 128) hits.push([x, y]);
    }
  }
  if (!hits.length) return [];
  const pts = [];
  for (let i = 0; i < count; i++) {
    const [hx, hy] = hits[Math.floor(Math.random() * hits.length)];
    pts.push([
      (hx - W / 2) / 26,
      -(hy - H / 2) / 26,
      (Math.random() - 0.5) * 0.6,
    ]);
  }
  return pts;
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-[18px] h-[18px] shrink-0"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.4M12 19.1v2.4M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-[18px] h-[18px] shrink-0"
      aria-hidden="true"
    >
      <path d="M20 14.5A8.5 8.5 0 119.5 4a6.8 6.8 0 1010.5 10.5z" />
    </svg>
  );
}
function ThemeIcons() {
  return (
    <>
      <span className="ti-dark inline-flex">
        <SunIcon />
      </span>
      <span className="ti-light inline-flex">
        <MoonIcon />
      </span>
    </>
  );
}

function HeroCanvas({ onReady }) {
  const mountRef = useRef(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    if (typeof window === 'undefined' || reduceMotion()) return;
    const mount = mountRef.current;
    if (!mount) return;

    let cancelled = false;
    let raf = 0;
    let cleanup = null;

    const start = async () => {
      const THREE = await import('three');
      if (cancelled) return;

      const family =
        getComputedStyle(mount).getPropertyValue('--font-sora').trim() ||
        'Arial';
      try {
        await document.fonts.load(`700 240px ${family}`, 'XORVIA');
      } catch (e) {}
      if (cancelled) return;

      const COUNT = window.innerWidth < 768 ? 500 : 800;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        60,
        mount.clientWidth / mount.clientHeight,
        0.1,
        1000
      );
      camera.position.z = 40;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.innerWidth >= 768,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      mount.appendChild(renderer.domElement);

      const targets = sampleWordPoints('XORVIA', COUNT, family);
      const positions = new Float32Array(COUNT * 3);
      const colors = new Float32Array(COUNT * 3);
      const starts = [];
      const homes = [];

      const cA = new THREE.Color('#4A6CF7');
      const cB = new THREE.Color('#7A5CFF');
      const cC = new THREE.Color('#9D6CFF');

      for (let i = 0; i < COUNT; i++) {
        const sx = (Math.random() - 0.5) * 70;
        const sy = (Math.random() - 0.5) * 50 - 10;
        const sz = (Math.random() - 0.5) * 30;
        starts.push([sx, sy, sz]);
        positions[i * 3] = sx;
        positions[i * 3 + 1] = sy;
        positions[i * 3 + 2] = sz;

        const t = targets[i] || [0, 0, 0];
        homes.push(t);

        const mix = (t[0] + 26) / 52;
        const col =
          mix < 0.5
            ? cA.clone().lerp(cB, mix * 2)
            : cB.clone().lerp(cC, (mix - 0.5) * 2);
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const sprite = (() => {
        const s = document.createElement('canvas');
        s.width = 64;
        s.height = 64;
        const g = s.getContext('2d');
        const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(200,210,255,0.8)');
        grad.addColorStop(1, 'rgba(120,140,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(s);
      })();

      const mat = new THREE.PointsMaterial({
        size: 0.55,
        map: sprite,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      let visible = true;
      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0 }
      );
      io.observe(mount);

      const t0 = performance.now();
      const DRIFT = 1000;
      const CONVERGE = 2200;
      let readyFired = false;

      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        if (!visible) return;
        const el = now - t0;
        const pos = geo.attributes.position.array;

        if (el < DRIFT) {
          for (let i = 0; i < COUNT; i++) pos[i * 3 + 1] += 0.02;
        } else {
          if (!readyFired) {
            readyFired = true;
            readyRef.current?.();
          }
          const k = Math.min((el - DRIFT) / CONVERGE, 1);
          const ease = 1 - Math.pow(1 - k, 3);
          for (let i = 0; i < COUNT; i++) {
            const s = starts[i];
            const h = homes[i];
            const breathe = k >= 1 ? Math.sin(el / 600 + i) * 0.06 : 0;
            pos[i * 3] = s[0] + (h[0] - s[0]) * ease;
            pos[i * 3 + 1] = s[1] + (h[1] - s[1]) * ease + breathe;
            pos[i * 3 + 2] = s[2] + (h[2] - s[2]) * ease;
          }
        }
        geo.attributes.position.needsUpdate = true;
        points.rotation.y = Math.sin(el / 4000) * 0.06;
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(tick);

      const onResize = () => {
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
      };
      window.addEventListener('resize', onResize);

      cleanup = () => {
        io.disconnect();
        window.removeEventListener('resize', onResize);
        renderer.dispose();
        geo.dispose();
        mat.dispose();
        sprite.dispose();
        if (renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    };

    const idle =
      window.requestIdleCallback ||
      ((cb) => window.setTimeout(cb, 200));
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout;
    const handle = idle(() => {
      start().catch(() => {
        readyRef.current?.();
      });
    });

    return () => {
      cancelled = true;
      cancelIdle(handle);
      cancelAnimationFrame(raf);
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute top-0 left-0 right-0 h-[56vh] z-0 max-[768px]:h-[44vh] max-[420px]:h-[40vh]"
      aria-hidden="true"
    />
  );
}

export default function Page() {
  const [showPre, setShowPre] = useState(true);
  const [preExit, setPreExit] = useState(false);
  const [revealHero, setRevealHero] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const handleReady = useCallback(() => setRevealHero(true), []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      document.documentElement.classList.add('theme-ready');
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.classList.contains('light') ? 'dark' : 'light';
    root.classList.toggle('light', next === 'light');
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem('xorvia_theme', next);
    } catch (e) {}
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const MIN_SHOW = 900;
    const MAX_WAIT = 10000;
    const startedAt = performance.now();
    let finished = false;
    let tShow;
    let tExit;

    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, MIN_SHOW - (performance.now() - startedAt));
      tShow = setTimeout(() => {
        setPreExit(true);
        tExit = setTimeout(() => setShowPre(false), 600);
      }, wait);
    };

    const onLoaded = () => {
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      fontsReady.then(finish, finish);
    };

    if (document.readyState === 'complete') {
      onLoaded();
    } else {
      window.addEventListener('load', onLoaded);
    }
    const safety = setTimeout(finish, MAX_WAIT);

    return () => {
      window.removeEventListener('load', onLoaded);
      clearTimeout(safety);
      clearTimeout(tShow);
      clearTimeout(tExit);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => setNavScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = menuOpen || showPre ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen, showPre]);

  useEffect(() => {
    if (!preExit) return;
    const t = setTimeout(() => setRevealHero(true), 1800);
    return () => clearTimeout(t);
  }, [preExit]);

  useEffect(() => {
    if (reduceMotion()) {
      setPrefersReduced(true);
      setRevealHero(true);
    }
  }, []);

  useEffect(() => {
    if (reduceMotion()) return;
    document.documentElement.classList.add('js-anim');
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || reduceMotion() || showPre) return;

    let cancelled = false;
    let ctx;

    (async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.utils.toArray('[data-stagger]').forEach((group) => {
            gsap.fromTo(
              group.querySelectorAll('[data-item]'),
              { opacity: 0, y: 28 },
              {
                opacity: 1,
                y: 0,
                duration: 0.7,
                stagger: 0.1,
                ease: 'power3.out',
                scrollTrigger: { trigger: group, start: 'top 82%' },
              }
            );
          });

          gsap.utils.toArray('[data-words]').forEach((q) => {
            gsap.fromTo(
              q.querySelectorAll('.w'),
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.04,
                ease: 'power2.out',
                scrollTrigger: { trigger: q, start: 'top 78%' },
              }
            );
            const rule = q.parentElement.querySelector('.quote-rule');
            const attr = q.parentElement.querySelector('.quote-attr');
            if (rule)
              gsap.fromTo(
                rule,
                { width: 0 },
                {
                  width: 80,
                  duration: 0.8,
                  ease: 'power2.out',
                  delay: 0.4,
                  scrollTrigger: { trigger: q, start: 'top 78%' },
                }
              );
            if (attr)
              gsap.fromTo(
                attr,
                { opacity: 0 },
                {
                  opacity: 0.8,
                  duration: 0.6,
                  delay: 0.7,
                  scrollTrigger: { trigger: q, start: 'top 78%' },
                }
              );
          });

          gsap.utils.toArray('[data-rise]').forEach((el) => {
            gsap.fromTo(
              el,
              { opacity: 0, y: 40 },
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.15,
                ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 82%' },
              }
            );
          });
        });

        if (document.fonts?.ready) {
          document.fonts.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        }
      } catch (e) {
        document.documentElement.classList.remove('js-anim');
      }
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [showPre]);

  const splitWords = (text) =>
    text.split(' ').map((w, i) => (
      <span className="w inline-block" key={i}>
        {w}&nbsp;
      </span>
    ));

  return (
    <div
      className={`${sora.variable} ${inter.variable} ${dmMono.variable} f-body font-light`}
    >
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <style dangerouslySetInnerHTML={{ __html: GLOBAL_CSS }} />

      {showPre && (
        <div
          className={`preloader fixed inset-0 z-[1000] bg-[rgb(var(--bg))] flex items-center justify-center ${
            preExit ? 'is-exit' : ''
          }`}
          role="status"
          aria-label="Loading"
        >
          <div className="flex flex-col items-center gap-[1.8rem]">
            <div className="pre-logo relative w-[96px] h-[96px] flex items-center justify-center">
              <span className="pre-ring absolute inset-0 rounded-full" />
              <span className="pre-glow absolute inset-[18%] rounded-full" />
              <Image
                src="/images/logo.png"
                alt=""
                width={56}
                height={56}
                priority
                className="pre-mark relative w-[56px] h-[56px] object-contain"
              />
            </div>
            <span className="pre-bar">
              <span className="pre-bar-fill" />
            </span>
          </div>
        </div>
      )}
      <noscript>
        <style>{'.preloader{display:none !important}'}</style>
      </noscript>

      <header
        className={`fixed top-0 left-0 w-full z-[100] flex items-center justify-between transition-all duration-[400ms] ease-[ease] ${
          navScrolled
            ? 'bg-[rgb(var(--bg)/85%)] backdrop-blur-md border-b border-[rgb(var(--ink)/10%)] py-[0.9rem] px-8 max-[768px]:px-4 max-[480px]:px-3'
            : 'py-[1.3rem] px-8 max-[768px]:py-3 max-[768px]:px-4 max-[480px]:py-2 max-[480px]:px-3'
        }`}
      >
        <Link
          href="#top"
          className="flex items-center f-display font-semibold text-[1.4rem] tracking-[-0.01em] text-[rgb(var(--ink))] max-[480px]:text-[1rem] max-[480px]:gap-[0.3rem]"
        >
          <Image
            src="/images/logo.png"
            alt="Xorvia"
            width={30}
            height={30}
            priority
            className="w-[30px] h-[30px]  object-contain [filter:drop-shadow(0_0_6px_rgba(124,108,255,0.3))] max-[480px]:w-[24px] max-[480px]:h-[24px]"
          />
          <span  className='bg-linear-to-r  from-indigo-500 to-purple-500 bg-clip-text text-transparent'>orvia</span>
        </Link>
        <nav className="flex gap-8 max-[768px]:hidden" aria-label="Primary">
          {NAV_LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="nav-link text-[0.92rem] text-[rgb(var(--ink)/78%)] relative py-[0.2rem] hover:text-[rgb(var(--ink))]"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex gap-[0.7rem] items-center max-[768px]:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="theme-toggle inline-flex items-center justify-center w-9 h-9 rounded-full border border-[rgb(var(--ink)/12%)] text-[rgb(var(--ink))] bg-transparent cursor-pointer transition-colors duration-300 hover:border-[#4a6cf7] hover:bg-[#4a6cf7]/[0.08]"
          >
            <ThemeIcons />
          </button>
          <Link href="/auth/Login" className={`${BTN} ${BTN_GHOST} ${BTN_SM}`}>
            Sign in
          </Link>
          <Link href="/auth/Signup" className={`${BTN} ${BTN_FILL} ${BTN_SM}`}>
            Start free
          </Link>
        </div>
        <button
          className="hidden max-[768px]:flex flex-col gap-[5px] bg-transparent border-none cursor-pointer p-[6px]"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <span className="w-6 h-[2px] bg-[#4a6cf7] rounded-[2px] transition-[0.3s]" />
          <span className="w-6 h-[2px] bg-[#4a6cf7] rounded-[2px] transition-[0.3s]" />
          <span className="w-6 h-[2px] bg-[#4a6cf7] rounded-[2px] transition-[0.3s]" />
        </button>
      </header>

      <div
        className={`fixed inset-0 z-[200] bg-[rgb(var(--bg)/97%)] backdrop-blur-sm flex flex-col items-center justify-center gap-[1.6rem] transition-transform duration-[450ms] ease-[ease] overflow-y-auto pt-20 pb-8 max-[480px]:gap-[1.2rem] max-[480px]:pt-16 ${
          menuOpen ? 'translate-x-0 visible' : 'translate-x-full invisible'
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!menuOpen}
      >
        <button
          className="absolute top-4 right-6 bg-transparent border-none text-[rgb(var(--ink))] text-[2rem] cursor-pointer leading-none max-[480px]:top-3 max-[480px]:right-4 max-[480px]:text-[1.8rem]"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        >
          ×
        </button>
        {NAV_LINKS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            className="f-display text-[1.5rem] text-[rgb(var(--ink))] max-[480px]:text-[1.2rem]"
          >
            {label}
          </Link>
        ))}
        <Link
          href="/auth/Signup"
          className={`${BTN} ${BTN_FILL} ${BTN_LG}`}
          onClick={() => setMenuOpen(false)}
        >
          Start free
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="theme-toggle inline-flex items-center gap-[0.6rem] f-body font-semibold text-[0.95rem] text-[rgb(var(--ink)/78%)] bg-transparent border border-[rgb(var(--ink)/12%)] rounded-full py-[0.6rem] px-[1.4rem] cursor-pointer transition-colors duration-300 hover:border-[#4a6cf7] hover:text-[rgb(var(--ink))]"
        >
          <ThemeIcons />
          <span className="ti-dark">Light mode</span>
          <span className="ti-light">Dark mode</span>
        </button>
      </div>

      <main id="top">
        <section className="relative min-h-screen flex flex-col items-center justify-start bg-[rgb(var(--bg))] overflow-hidden pb-16 max-[768px]:pb-12 max-[480px]:pb-8">
          <div className="orb orb-a absolute rounded-full opacity-[0.18] z-0 pointer-events-none w-[420px] h-[420px] [background:radial-gradient(circle,#4a6cf7,transparent_70%)] top-[-10%] left-[-5%]" />
          <div className="orb orb-b absolute rounded-full opacity-[0.18] z-0 pointer-events-none w-[360px] h-[360px] [background:radial-gradient(circle,#9d6cff,transparent_70%)] bottom-[-15%] right-[-8%]" />
          <div className="orb orb-c absolute rounded-full opacity-[0.18] z-0 pointer-events-none w-[300px] h-[300px] [background:radial-gradient(circle,rgb(var(--orb-c)),transparent_70%)] top-[40%] right-[20%]" />
          {preExit && <HeroCanvas onReady={handleReady} />}

          {prefersReduced && (
            <div className="absolute top-[22vh] z-0 f-display font-bold text-[clamp(3rem,12vw,9rem)] [background:linear-gradient(100deg,#4a6cf7,#9d6cff)] bg-clip-text text-transparent">
              XORVIA
            </div>
          )}

          <div
            className="hero-content relative z-[2] text-center flex flex-col items-center gap-[1.3rem] mt-[44vh] px-6 max-w-[680px] max-[768px]:mt-[34vh] max-[768px]:px-5 max-[480px]:mt-[28vh] max-[480px]:px-4 max-[480px]:gap-[1rem]"
            data-revealed={revealHero ? 'true' : 'false'}
          >
            <span className="hero-item f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] max-[480px]:text-[0.65rem]">
              FROM IDEA TO LAUNCH-READY
            </span>
            <h1 className="hero-item f-display font-normal text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.15] tracking-[-0.02em] text-[rgb(var(--ink))] max-[480px]:text-[1.8rem]">
              Build your entire startup from just an idea.
            </h1>
            <p className="hero-item max-w-[560px] text-[clamp(0.95rem,1.6vw,1.1rem)] leading-[1.7] text-[rgb(var(--ink)/70%)] max-[480px]:text-[0.9rem]">
              Describe your vision once. Xorvia generates your market research,
              business plan, brand, financials, website, and launch roadmap —
              everything you need to go live.
            </p>
            <div className="hero-item flex gap-4 flex-wrap justify-center mt-[0.4rem] max-[768px]:flex-col max-[768px]:w-full max-[768px]:max-w-[320px] max-[480px]:gap-3 max-[480px]:mt-[0.2rem]">
              <Link
                href="/main"
                className={`${BTN} ${BTN_FILL} ${BTN_LG} max-[768px]:w-full`}
              >
                Build my startup
              </Link>
              <Link
                href="#how"
                className={`${BTN} ${BTN_GHOST} ${BTN_LG} max-[768px]:w-full`}
              >
                See how it works →
              </Link>
            </div>
            <p className="hero-item f-mono text-[0.72rem] tracking-[0.12em] text-[rgb(var(--ink)/65%)] mt-[0.2rem] max-[480px]:text-[0.65rem]">
              Free to start · No card required · Ready in 2–3 minutes
            </p>
          </div>
        </section>

        <section
          className="py-28 relative overflow-hidden bg-[rgb(var(--bg-alt))] max-[768px]:py-20 max-[480px]:py-16"
          id="how"
        >
          <div className="max-w-[1200px] mx-auto px-8 w-full text-center mb-14 max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[768px]:mb-10 max-[480px]:mb-8">
            <span className="f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] max-[480px]:text-[0.65rem]">
              HOW IT WORKS
            </span>
            <h2 className="f-display font-normal text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.1] tracking-[-0.02em] mt-[0.8rem] max-[480px]:text-[1.8rem] max-[480px]:mt-[0.6rem]">
              Three steps to a launch-ready business.
            </h2>
          </div>
          <div
            className="max-w-[1200px] mx-auto px-8 w-full grid grid-cols-3 gap-6 max-[900px]:grid-cols-1 max-[900px]:max-w-[520px] max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[480px]:gap-4"
            data-stagger
          >
            {[
              {
                n: '01',
                t: 'Share your idea',
                b: 'Tell us your concept, target market, and budget. A sentence is enough to begin.',
              },
              {
                n: '02',
                t: 'Xorvia builds it',
                b: 'Our AI analyzes demand, studies competitors, and generates every asset your startup needs.',
              },
              {
                n: '03',
                t: 'Review and launch',
                b: 'Get a complete dashboard with your plan, brand, site, and a day-by-day roadmap to go live.',
              },
            ].map((s) => (
              <article
                className="group p-[2.2rem] border border-[rgb(var(--ink)/8%)] rounded-2xl bg-[rgb(var(--ink)/4%)] transition-[border-color,transform] duration-300 hover:border-[#7c6cff]/40 hover:-translate-y-1 max-[480px]:p-[1.6rem]"
                data-item
                key={s.n}
              >
                <span className="f-mono text-[1rem] text-[rgb(var(--accent-text))] tracking-[0.1em] max-[480px]:text-[0.9rem]">
                  {s.n}
                </span>
                <h3 className="f-body font-semibold text-[1.2rem] mt-4 mb-[0.6rem] max-[480px]:text-[1rem] max-[480px]:mt-3">
                  {s.t}
                </h3>
                <p className="text-[1rem] leading-[1.75] text-[rgb(var(--ink)/72%)] max-[480px]:text-[0.9rem]">
                  {s.b}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          className="py-28 relative overflow-hidden max-[768px]:py-20 max-[480px]:py-16"
          id="delivers"
        >
          <div className="max-w-[1200px] mx-auto px-8 w-full text-center mb-14 max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[768px]:mb-10 max-[480px]:mb-8">
            <span className="f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] max-[480px]:text-[0.65rem]">
              EVERYTHING IN ONE PLACE
            </span>
            <h2 className="f-display font-normal text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.1] tracking-[-0.02em] mt-[0.8rem] max-[480px]:text-[1.8rem] max-[480px]:mt-[0.6rem]">
              One idea in. A whole company out.
            </h2>
            <p className="text-[1rem] leading-[1.75] text-[rgb(var(--ink)/72%)] max-w-[560px] mx-auto mt-4 max-[480px]:text-[0.9rem] max-[480px]:mt-3">
              Xorvia generates eight complete deliverables, each ready to use
              or export — no consultants, no blank pages.
            </p>
          </div>
          <div
            className="max-w-[1200px] mx-auto px-8 w-full grid grid-cols-4 gap-[1.2rem] max-[1100px]:grid-cols-2 max-[768px]:grid-cols-1 max-[480px]:grid-cols-1 max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[480px]:gap-3"
            data-stagger
          >
            {DELIVERABLES.map((d) => (
              <article
                className="deliver p-[1.8rem] border border-[rgb(var(--ink)/8%)] rounded-2xl bg-[rgb(var(--ink)/4%)] transition-[border-color,transform] duration-300 hover:border-[#7c6cff]/50 hover:-translate-y-1 max-[480px]:p-[1.4rem]"
                data-item
                key={d.t}
              >
                <span className="inline-flex text-[rgb(var(--accent-text))] mb-[0.9rem] [&_svg]:w-[26px] [&_svg]:h-[26px] max-[480px]:mb-[0.6rem] max-[480px]:[&_svg]:w-[22px] max-[480px]:[&_svg]:h-[22px]">
                  {d.icon}
                </span>
                <h3 className="f-body font-semibold text-[1.05rem] mb-[0.4rem] max-[480px]:text-[0.95rem]">
                  {d.t}
                </h3>
                <p className="text-[0.9rem] leading-[1.6] text-[rgb(var(--ink)/68%)] max-[480px]:text-[0.8rem]">
                  {d.b}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-28 relative overflow-hidden min-h-[80vh] flex items-center justify-center bg-[rgb(var(--bg))] max-[768px]:py-20 max-[768px]:min-h-0 max-[480px]:py-16">
          <div className="orb orb-a absolute rounded-full opacity-[0.18] z-0 pointer-events-none w-[420px] h-[420px] [background:radial-gradient(circle,#4a6cf7,transparent_70%)] top-[-10%] left-[-5%] max-[768px]:w-[300px] max-[768px]:h-[300px]" />
          <div className="orb orb-c absolute rounded-full opacity-[0.18] z-0 pointer-events-none w-[300px] h-[300px] [background:radial-gradient(circle,rgb(var(--orb-c)),transparent_70%)] top-[40%] right-[20%] max-[768px]:w-[250px] max-[768px]:h-[250px]" />
          <div className="relative z-[2] text-center max-w-[880px] px-6 flex flex-col items-center gap-[1.6rem] max-[480px]:px-4 max-[480px]:gap-[1.2rem]">
            <blockquote
              className="f-display font-light italic text-[clamp(1.8rem,4.5vw,3.8rem)] leading-[1.18] tracking-[-0.02em] text-[rgb(var(--ink))] max-[480px]:text-[1.6rem]"
              data-words
            >
              {splitWords('Most startups die from a blank page. Xorvia fills it.')}
            </blockquote>
            <span className="quote-rule h-px bg-[#4a6cf7] shadow-[0_0_6px_rgba(74,108,247,0.5)] w-0" />
            <span className="quote-attr f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] opacity-0">
              — BUILT FOR FOUNDERS
            </span>
          </div>
        </section>

        <section
          className="py-28 relative overflow-hidden bg-[rgb(var(--bg-alt))] max-[768px]:py-20 max-[480px]:py-16"
          id="why"
        >
          <div className="max-w-[1200px] mx-auto px-8 w-full text-center mb-14 max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[768px]:mb-10 max-[480px]:mb-8">
            <span className="f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] max-[480px]:text-[0.65rem]">
              WHY XORVIA
            </span>
            <h2 className="f-display font-normal text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.1] tracking-[-0.02em] mt-[0.8rem] max-[480px]:text-[1.8rem] max-[480px]:mt-[0.6rem]">
              Six reasons founders start here.
            </h2>
          </div>
          <div
            className="max-w-[1200px] mx-auto px-8 w-full grid grid-cols-3 gap-[1.2rem] max-[900px]:grid-cols-2 max-[768px]:grid-cols-1 max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[480px]:gap-3"
            data-stagger
          >
            {[
              ['REAL RESEARCH', 'Market size, growth rates, and competitor analysis grounded in real data — not guesses.'],
              ['VALIDATION FIRST', 'Get a clear verdict on your idea before you spend a dollar building it.'],
              ['BRAND IN MINUTES', 'Names, logos, color palettes, and voice — a complete identity kit, ready to download.'],
              ['FINANCIALS THAT ADD UP', 'Revenue projections, pricing strategy, and break-even analysis you can take to investors.'],
              ['A SITE READY TO SHIP', 'Generated pages, copy, and structure — export to HTML or Webflow in one click.'],
              ['A ROADMAP TO LAUNCH', 'A day-by-day plan with a pre-launch checklist so nothing slips through the cracks.'],
            ].map(([k, v]) => (
              <article
                className="border border-[rgb(var(--ink)/8%)] rounded-2xl p-8 transition-[border-color] duration-300 hover:border-[#7c6cff]/40 max-[480px]:p-[1.4rem]"
                data-item
                key={k}
              >
                <span className="f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--accent-text))] block mb-[0.8rem] max-[480px]:text-[0.65rem] max-[480px]:mb-[0.6rem]">
                  {k}
                </span>
                <p className="text-[1rem] leading-[1.75] text-[rgb(var(--ink)/72%)] max-[480px]:text-[0.9rem]">
                  {v}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          className="py-28 relative overflow-hidden max-[768px]:py-20 max-[480px]:py-16"
          id="pricing"
        >
          <div className="max-w-[1200px] mx-auto px-8 w-full text-center mb-14 max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[768px]:mb-10 max-[480px]:mb-8">
            <span className="f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] max-[480px]:text-[0.65rem]">
              SIMPLE, TRANSPARENT PRICING
            </span>
            <h2 className="f-display font-normal text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.1] tracking-[-0.02em] mt-[0.8rem] max-[480px]:text-[1.8rem] max-[480px]:mt-[0.6rem]">
              Choose the plan that fits your journey.
            </h2>
            <p className="text-[1rem] leading-[1.75] text-[rgb(var(--ink)/72%)] max-w-[560px] mx-auto mt-4 max-[480px]:text-[0.9rem] max-[480px]:mt-3">
              No hidden fees. Cancel anytime.
            </p>
          </div>
          <div
            className="max-w-[1200px] mx-auto px-8 w-full grid grid-cols-3 gap-6 items-stretch max-[900px]:grid-cols-1 max-[900px]:max-w-[460px] max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[480px]:gap-4"
            data-stagger
          >
            {PLANS.map((p) => (
              <article
                className={`relative flex flex-col p-[2.4rem_2rem] border rounded-2xl max-[480px]:p-[1.8rem_1.4rem] ${
                  p.featured
                    ? 'border-[#4a6cf7]/60 bg-[#4a6cf7]/[0.06] shadow-[0_12px_40px_rgba(74,108,247,0.14)] max-[900px]:order-[-1]'
                    : 'border-[rgb(var(--ink)/10%)] bg-[rgb(var(--ink)/4%)]'
                }`}
                data-item
                key={p.name}
              >
                {p.featured && (
                  <span className="absolute top-[-0.8rem] left-1/2 -translate-x-1/2 bg-[#3d5ee8] text-white f-mono text-[0.62rem] tracking-[0.16em] uppercase py-[0.35rem] px-[0.9rem] rounded-full whitespace-nowrap max-[480px]:text-[0.55rem] max-[480px]:py-[0.3rem] max-[480px]:px-[0.7rem]">
                    Most popular
                  </span>
                )}
                <h3 className="f-display font-semibold text-[1.3rem] max-[480px]:text-[1.1rem]">
                  {p.name}
                </h3>
                <p className="text-[0.88rem] text-[rgb(var(--ink)/68%)] mt-[0.4rem] mb-[1.2rem] min-h-[2.4em] max-[480px]:text-[0.8rem] max-[480px]:mb-[1rem]">
                  {p.desc}
                </p>
                <div className="flex items-baseline gap-[0.3rem] mb-[1.4rem] max-[480px]:mb-[1rem]">
                  <span className="f-display font-semibold text-[2.6rem] text-[rgb(var(--ink))] max-[480px]:text-[2rem]">
                    {p.price}
                  </span>
                  <span className="text-[0.85rem] text-[rgb(var(--ink)/62%)] max-[480px]:text-[0.75rem]">
                    /month
                  </span>
                </div>
                <Link
                  href="#"
                  className={`${BTN} ${p.featured ? BTN_FILL : BTN_GHOST} ${BTN_LG} w-full mb-[1.6rem] max-[480px]:mb-[1.2rem]`}
                >
                  {p.cta}
                </Link>
                <ul className="list-none flex flex-col gap-[0.7rem] max-[480px]:gap-[0.5rem]">
                  {p.feats.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-[0.6rem] text-[0.9rem] text-[rgb(var(--ink)/78%)] leading-[1.4] max-[480px]:text-[0.8rem] max-[480px]:gap-[0.5rem]"
                    >
                      <span
                        className="text-[rgb(var(--accent-text))] font-semibold shrink-0"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section
          className="py-28 relative overflow-hidden bg-[rgb(var(--bg-alt))] max-[768px]:py-20 max-[480px]:py-16"
          id="faq"
        >
          <div className="max-w-[1200px] mx-auto px-8 w-full text-center mb-14 max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[768px]:mb-10 max-[480px]:mb-8">
            <span className="f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] max-[480px]:text-[0.65rem]">
              QUESTIONS
            </span>
            <h2 className="f-display font-normal text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.1] tracking-[-0.02em] mt-[0.8rem] max-[480px]:text-[1.8rem] max-[480px]:mt-[0.6rem]">
              Frequently asked.
            </h2>
          </div>
          <div
            className="max-w-[760px] mx-auto px-8 w-full flex flex-col gap-[0.8rem] max-[768px]:px-[1.4rem] max-[480px]:px-4 max-[480px]:gap-[0.6rem]"
            data-stagger
          >
            {FAQS.map((f) => (
              <details
                className="faq group border border-[rgb(var(--ink)/8%)] rounded-2xl px-[1.4rem] bg-[rgb(var(--ink)/4%)] transition-[border-color] duration-300 open:border-[#7c6cff]/40 max-[480px]:px-3"
                data-item
                key={f.q}
              >
                <summary className="faq-q flex items-center justify-between gap-4 cursor-pointer list-none py-[1.2rem] f-body font-semibold text-[1rem] text-[rgb(var(--ink))] [&::-webkit-details-marker]:hidden max-[480px]:py-[0.9rem] max-[480px]:text-[0.9rem] max-[480px]:gap-3">
                  {f.q}
                  <span
                    className="text-[rgb(var(--accent-text))] text-[1.4rem] leading-none transition-transform duration-300 shrink-0 group-open:rotate-45 max-[480px]:text-[1.2rem]"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="pt-0 pb-[1.3rem] text-[0.95rem] leading-[1.75] text-[rgb(var(--ink)/72%)] max-[480px]:pb-[1rem] max-[480px]:text-[0.85rem]">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="py-28 relative overflow-hidden text-center bg-[rgb(var(--bg))] max-[768px]:py-20 max-[480px]:py-16">
          <p
            className="text-[clamp(1.05rem,2vw,1.35rem)] text-[rgb(var(--ink)/80%)] mb-14 leading-[1.6] px-4 max-[480px]:text-[1rem] max-[480px]:mb-10"
            data-rise
          >
            Trusted by founders, indie hackers, and teams
            <br />
            turning ideas into companies.
          </p>
          <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] [-webkit-mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
            <div
              className="marquee-track flex gap-16 w-max max-[420px]:gap-10 max-[480px]:gap-8"
              aria-hidden="true"
            >
              {[...WORDMARKS, ...WORDMARKS].map((w, i) => (
                <span
                  className="f-display font-semibold text-[1.5rem] text-[rgb(var(--ink)/50%)] whitespace-nowrap tracking-[-0.01em] max-[420px]:text-[1.2rem] max-[480px]:text-[1rem]"
                  key={i}
                >
                  {w}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-bg py-28 relative overflow-hidden min-h-[90vh] flex items-center justify-center bg-[length:300%_300%] animate-[grad_20s_ease_infinite] max-[768px]:py-20 max-[480px]:py-16 max-[480px]:min-h-0">
          <div
            className="text-center flex flex-col items-center gap-[1.3rem] px-6 max-[480px]:px-4 max-[480px]:gap-[1rem]"
            data-rise
          >
            <span className="f-mono text-[0.72rem] tracking-[0.28em] uppercase text-[rgb(var(--label))] max-[480px]:text-[0.65rem]">
              READY TO BUILD?
            </span>
            <h2 className="f-display font-light text-[clamp(2.6rem,7vw,6rem)] tracking-[-0.03em] text-[rgb(var(--ink))] max-[480px]:text-[2rem]">
              Meet Xorvia.
            </h2>
            <p className="max-w-[520px] text-[1.05rem] text-[rgb(var(--ink)/72%)] leading-[1.6] max-[480px]:text-[0.95rem]">
              Turn your idea into a launch-ready startup today.
              <br />
              Free to start, no card required.
            </p>
            <div className="flex gap-4 flex-wrap justify-center mt-[0.4rem] max-[768px]:flex-col max-[768px]:w-full max-[768px]:max-w-[320px] max-[480px]:gap-3 max-[480px]:w-full">
              <Link
                href="#"
                className={`${BTN} ${BTN_FILL} ${BTN_LG} max-[768px]:w-full`}
              >
                Build my startup
              </Link>
              <Link
                href="#how"
                className={`${BTN} ${BTN_GHOST} ${BTN_LG} max-[768px]:w-full`}
              >
                See how it works →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

const I = {
  search: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
  ),
  plan: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" /></svg>
  ),
  brand: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r="2.5" /><circle cx="6.5" cy="11.5" r="2.5" /><circle cx="17.5" cy="14.5" r="2.5" /><path d="M2 21l4-4M22 21l-4-4" /></svg>
  ),
  finance: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M7 14l3-4 3 2 4-6" /></svg>
  ),
  web: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M3 9h18M7 4v5" /></svg>
  ),
  market: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><rect x="7" y="11" width="3" height="6" /><rect x="13" y="7" width="3" height="10" /></svg>
  ),
  launch: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /><path d="M12 2a8 8 0 00-5 14l-2 6 5-3 5 3-2-6a8 8 0 00-4-14z" opacity="0" /><path d="M4.5 16.5l-1.5 4 4-1.5M14 6l4 4M11 13a9 9 0 016-9 9 9 0 01-9 6z" /></svg>
  ),
  growth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l6-6 4 4 7-7" /><path d="M17 4h4v4" /></svg>
  ),
};

const DELIVERABLES = [
  { t: 'Market Research', b: 'Demand, market size, growth rates, and competitor analysis grounded in data.', icon: I.search },
  { t: 'Idea Validation', b: 'A clear verdict and score on your concept before you invest in building it.', icon: I.market },
  { t: 'Business Plan', b: 'Executive summary, problem, solution, and revenue model — investor-ready.', icon: I.plan },
  { t: 'Brand & Design', b: 'Names, logos, color palette, typography, and brand voice in one kit.', icon: I.brand },
  { t: 'Financial Plan', b: 'Revenue projections, pricing strategy, and break-even analysis.', icon: I.finance },
  { t: 'Website Structure', b: 'Generated pages and copy, exportable to HTML or Webflow in a click.', icon: I.web },
  { t: 'Marketing Strategy', b: 'Channel plan, content calendar, and sample posts ready to publish.', icon: I.launch },
  { t: 'Launch Roadmap', b: 'A day-by-day plan and pre-launch checklist to take you live.', icon: I.growth },
];

const PLANS = [
  {
    name: 'Free',
    desc: 'Perfect for exploring the platform.',
    price: '$0',
    cta: 'Get started free',
    featured: false,
    feats: [
      '1 startup idea generation',
      'Basic validation report',
      'Simple business plan outline',
      'Brand name suggestions',
      'Community support',
    ],
  },
  {
    name: 'Plus',
    desc: 'For serious founders ready to launch.',
    price: '$9',
    cta: 'Upgrade to Plus',
    featured: true,
    feats: [
      'Everything in Free, plus:',
      '5 startup ideas per month',
      'Complete validation & market research',
      'Full business plan with financials',
      'Brand identity & logo design',
      'Website structure & copy',
      'Marketing strategy & launch roadmap',
    ],
  },
  {
    name: 'Pro',
    desc: 'For agencies and serial entrepreneurs.',
    price: '$39',
    cta: 'Upgrade to Pro',
    featured: false,
    feats: [
      'Everything in Plus, plus:',
      'Unlimited startup ideas',
      'Advanced AI customization',
      'Export to Webflow / HTML',
      'Growth & scaling strategies',
      'Priority support',
      'Team collaboration',
    ],
  },
];

const FAQS = [
  { q: 'Can I switch plans anytime?', a: 'Yes. You can upgrade, downgrade, or cancel your plan at any time. Changes take effect immediately.' },
  { q: 'Is there a free trial?', a: 'Both Plus and Pro come with a 14-day free trial. No credit card required to start.' },
  { q: 'What payment methods do you accept?', a: 'We accept all major credit cards, PayPal, and bank transfers for annual plans.' },
  { q: 'Can I get a refund?', a: 'Yes. We offer a 30-day money-back guarantee if you are not satisfied with the platform.' },
  { q: 'How accurate is the generated research?', a: 'Xorvia uses current market data to produce estimates and analysis. We recommend treating figures as a strong starting point and validating key numbers before major decisions.' },
];

const WORDMARKS = ['NEXUS', 'AETHER', 'KORVO', 'LUMEN', 'VERTEX', 'QUANTA', 'ORACLE', 'STRATA'];