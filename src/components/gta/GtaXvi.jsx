/**
 * GTA XVI — Gear To AdTECH x Velocity Infinity
 * Complete UI in one drop-in file (React 19 / 18, plain JSX).
 *
 * Exports
 *   GtaLanding   – full landing page (nav, hero video, prompt-to-billboard sandbox,
 *                  pipeline, inventory, Oasis telemetry, footer, floating Oasis pill)
 *   GtaStandby   – compact standby view (folded phones / outer screens)
 *   GtaWidget    – glanceable live widget page
 *   GtaXviApp    – default export: <GtaXviApp view="landing|standby|widget" />
 *   GTA_LINKS    – default internal paths; override per page with the `links` prop
 *
 * Requirements (see MERGE.md)
 *   - npm packages: react, lucide-react (both already in every Base44 template)
 *   - Tailwind: add the four colors `night`, `neon`, `sunset`, `aqua` to the config
 *   - Place this file under src/ so Tailwind scans it
 *
 * Router-agnostic: internal navigation uses plain <a href>, so it works with
 * React Router (Base44 SPA template), TanStack Router, or no router at all.
 * Styles are injected by <GtaStyles /> and scoped to `.gta-xvi`, so they never
 * change the host app's theme.
 */
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Gauge,
  Hash,
  LayoutTemplate,
  Loader2,
  LogIn,
  MapPin,
  Maximize2,
  MessagesSquare,
  MonitorSmartphone,
  Pause,
  Radar,
  Radio,
  Rocket,
  ScanLine,
  Send,
  Smartphone,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────────────────── */
/* Config & data                                                             */
/* ────────────────────────────────────────────────────────────────────────── */

export const GTA_LINKS = {
  home: "/",
  standby: "/standby",
  widget: "/widget",
  login: "/login?returnTo=%2Flibrary",
  campaigns: "/campaigns",
};

const OASIS_URL = "https://joinoasis.com/agents/008f59b4-b9b1-54d7-9a18-e77c03605abb";
const LIVE_SITE_URL = "https://gtaxvi-velocity-adtech.base44.app";
const SOLUTIONS_URL = "https://bob2bsolutionsarchitect.vercel.app/";
const VENMO_URL = "https://venmo.com/u/beau_moldenhauer";
const QR_SRC = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&format=svg&color=0d0618&bgcolor=ffffff&data=${encodeURIComponent(VENMO_URL)}`;

const HERO_VIDEO_URL =
  "https://base44.app/api/apps/6b1c373619652cf4ee149765/files/mp/public/6b1c373619652cf4ee149765/433e4e5cd958eda62265c2b1c3d665fb_gta-xvi-hero.mp4";
const HERO_ART =
  "https://media.base44.com/images/public/6b1c373619652cf4ee149765/aa7e5c49340c8de00ed5ec82ce803138_generated_image.png";
const BILLBOARD_CANVAS =
  "https://media.base44.com/images/public/6b1c373619652cf4ee149765/6c62f4f453090a1710ae3425a745e881_generated_image.png";

const OASIS_TEAMMATE = "GTA XVI";
const OASIS_CHANNEL = "#oasis-gtm-war-room";
const TEAM = ["Bo Moldenhauer", "Luca Passani", "Richard Lu", "Fernando Turrent"];

const OASIS_AGENTS = [
  { id: "scout", name: "Scout Agent", task: "Scanning OOH inventory + footfall data" },
  { id: "creative", name: "Creative Agent", task: "Formatting billboard artwork + copy" },
  { id: "buyer", name: "Media Buyer Agent", task: "Staging live CPM bid" },
];

const CITIES = [
  "TIMES SQUARE // NYC",
  "SUNSET BLVD // LA",
  "WYNWOOD // MIA",
  "MAGNIFICENT MILE // CHI",
  "SHIBUYA // TYO",
];

const HERO_STATS = [
  { value: "12,480", label: "Digital screens" },
  { value: "340", label: "Cities live" },
  { value: "1.8s", label: "Avg. launch" },
  { value: "24/7", label: "Agent coverage" },
];

const PIPELINE_STEPS = [
  {
    n: "01",
    title: "Target & Scout",
    icon: Radar,
    copy: "AI agents scan high-foot-traffic OOH inventory — Times Square spectaculars, transit hubs, highway digital boards — and score every screen against your audience.",
    tags: ["Footfall data", "Audience match"],
  },
  {
    n: "02",
    title: "Creative Auto-Fit",
    icon: LayoutTemplate,
    copy: "Your creative is resized, recropped and re-written for any screen aspect ratio — from a 1:1 kiosk to a 40ft wrap — in seconds, not studio weeks.",
    tags: ["Any aspect ratio", "Copy variants"],
  },
  {
    n: "03",
    title: "Velocity Bidding",
    icon: Gauge,
    copy: "Real-time programmatic OOH buying fires against live impression telemetry, so budget follows the screens that actually move people.",
    tags: ["Live telemetry", "Real-time CPM"],
  },
];

const PLACEMENTS = [
  {
    id: "spectacular",
    name: "Digital Spectacular",
    location: "Broadway & 47th // NYC",
    image:
      "https://media.base44.com/images/public/6b1c373619652cf4ee149765/29595ad6fff75b4c1569ec14f5302c06_generated_image.png",
    status: "ACTIVE",
    stats: [["Impr/day", "1.42M"], ["CPM", "$14.20"], ["ROI", "3.8x"]],
    detail:
      "40ft curved LED wrap above the intersection. Peak footfall 06:00–23:00, average dwell above six seconds.",
    price: "$18,400 / week",
  },
  {
    id: "liveboard",
    name: "Subway Liveboard",
    location: "Union Square Station // NYC",
    image:
      "https://media.base44.com/images/public/6b1c373619652cf4ee149765/256149baef74431f9218e61680aad79d_generated_image.png",
    status: "BIDDING",
    stats: [["Impr/day", "684K"], ["CPM", "$8.75"], ["ROI", "2.9x"]],
    detail:
      "Platform-level liveboards across four tracks. Agents are bidding on the morning and evening commute blocks.",
    price: "$6,900 / week",
  },
  {
    id: "kiosk",
    name: "Street Kiosk",
    location: "Ocean Drive // MIA",
    image:
      "https://media.base44.com/images/public/6b1c373619652cf4ee149765/c5dc6a98686fb3321d89d1fd1161742a_generated_image.png",
    status: "LOCKED",
    stats: [["Impr/day", "212K"], ["CPM", "$5.40"], ["ROI", "4.1x"]],
    detail:
      "Sidewalk kiosk network along the beach strip. Fully booked this cycle — agents auto-queue the next window.",
    price: "$2,350 / week",
  },
];

const PLACEMENT_BADGE = {
  ACTIVE: "border-aqua/60 bg-aqua/15 text-aqua",
  BIDDING: "border-sunset/60 bg-sunset/15 text-sunset",
  LOCKED: "border-white/25 bg-white/10 text-white/60",
};

const FEED = [
  ["12:54 PM", "Scout Agent", "flagged 18% CPM drop at Broadway & 47th"],
  ["12:55 PM", "Creative Agent", "pushed 40ft wrap proof to #oasis-gtm-war-room"],
  ["12:56 PM", "Media Buyer Agent", "staged $14.20 CPM bid on 46 screens — awaiting Slack approval"],
  ["12:57 PM", "GTA XVI", "approved launch from Slack — campaign live on street"],
];

const FEED_QUEUE = [
  ["12:58 PM", "Scout Agent", "re-balanced route around 7th Ave footfall surge"],
  ["12:59 PM", "Media Buyer Agent", "re-negotiated Union Square liveboard block at -6% CPM"],
  ["1:00 PM", "Creative Agent", "shipped 9:16 cutdown for transit screens"],
  ["1:01 PM", "GTA XVI", "logged playbook step — NYC Flash Launch SOP updated"],
];

const FEED_TONE = {
  "Scout Agent": "text-aqua",
  "Creative Agent": "text-neon",
  "Media Buyer Agent": "text-sunset",
  "GTA XVI": "text-white",
};

const PLAYBOOKS = [
  { name: "NYC Flash Launch SOP", meta: "14 steps · 3 agents · auto-compiled" },
  { name: "Transit Rush-Hour Takeover", meta: "9 steps · 2 agents · auto-compiled" },
];

const SANDBOX_NOTES = {
  idle: "Agents are working the street — metrics finalize when the bid closes.",
  running: "Oasis agents are moving. The bid holds until the teammate signs off.",
  awaiting: "Media Buyer staged the bid. Approve in Oasis Slack to take it live.",
  live: "Approved by the Oasis teammate — impressions are counting on the street.",
};

const WIDGET_STATS = [
  { label: "Impr / hr", value: "412K", accent: "text-aqua" },
  { label: "Active", value: "27", accent: "text-white" },
  { label: "Avg CPM", value: "$9.84", accent: "text-white" },
  { label: "Screens", value: "1,284", accent: "text-neon" },
];

const WIDGET_AGENTS = [
  { name: "Scout", state: "Scanning inventory", dot: "bg-aqua" },
  { name: "Creative", state: "Rendering 6s loop", dot: "bg-sunset" },
  { name: "Buyer", state: "Awaiting Slack approval", dot: "bg-neon" },
];

const WIDGET_BARS = [38, 54, 46, 72, 60, 88, 74, 96];

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" };

/* ────────────────────────────────────────────────────────────────────────── */
/* Helpers                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

function formatCount(value) {
  return value.toLocaleString("en-US");
}

function buildCampaign(prompt) {
  let hash = 11;
  for (let i = 0; i < prompt.length; i += 1) {
    hash = (hash * 31 + prompt.charCodeAt(i)) % 99991;
  }
  const impressions = 380000 + (hash % 52) * 23000;
  const cpm = 6.4 + (hash % 41) / 10;
  return {
    brand: prompt.replace(/^(launch|promote|advertise|sell)\s+/i, "").slice(0, 38).toUpperCase(),
    city: CITIES[hash % CITIES.length],
    impressions,
    reach: Math.round(impressions * 0.63),
    cpm: cpm.toFixed(2),
    budget: Math.round((impressions / 1000) * cpm),
    screens: 18 + (hash % 87),
    lift: (2.1 + (hash % 37) / 10).toFixed(1),
  };
}

function buildApprovalPayload(campaign) {
  return [
    ["teammate", OASIS_TEAMMATE],
    ["channel", OASIS_CHANNEL],
    ["action", "approve_campaign_launch"],
    ["campaign", campaign.brand],
    ["market", campaign.city],
    ["screens", String(campaign.screens)],
    ["bid_cpm", `$${campaign.cpm}`],
    ["budget", `$${formatCount(campaign.budget)}`],
    ["creative", "40ft wrap // 6s loop"],
  ];
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Scoped styles                                                             */
/* ────────────────────────────────────────────────────────────────────────── */

const GTA_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800;900&display=swap');

.gta-xvi {
  --gta-night: 265 62% 6%;
  --gta-fg: 0 0% 100%;
  --gta-neon: 336 100% 58%;
  --gta-sunset: 29 100% 50%;
  --gta-aqua: 184 100% 50%;
  --gta-font-display: "Anton", "Arial Narrow", Impact, sans-serif;
  --gta-font-body: "Inter", ui-sans-serif, system-ui, sans-serif;
  font-family: var(--gta-font-body);
  background-color: hsl(var(--gta-night));
  color: #fff;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}
html:has(.gta-xvi) { scroll-behavior: smooth; overflow-x: hidden; }
.gta-xvi ::selection { background: hsl(var(--gta-neon) / 0.45); color: #fff; }
.gta-xvi .font-display { font-family: var(--gta-font-display); letter-spacing: 0.01em; text-transform: none; }

.gta-xvi .vice-title {
  font-family: var(--gta-font-display);
  text-transform: uppercase;
  letter-spacing: 0.005em;
  -webkit-text-stroke: 3px #08030f;
  text-shadow: 0 10px 0 rgba(0,0,0,0.45), 0 0 70px hsl(var(--gta-neon) / 0.5);
}
.gta-xvi .vice-headline {
  font-family: var(--gta-font-display);
  text-transform: uppercase;
  letter-spacing: 0.015em;
  text-shadow: 0 6px 0 rgba(0,0,0,0.4), 0 0 44px hsl(var(--gta-neon) / 0.4);
}
.gta-xvi .xvi-watermark {
  font-family: var(--gta-font-display);
  -webkit-text-stroke: 3px hsl(var(--gta-neon) / 0.75);
  color: hsl(var(--gta-neon) / 0.12);
  opacity: 0.9;
  filter: drop-shadow(0 0 36px hsl(var(--gta-neon) / 0.5));
}
.gta-xvi .glow-pink,
.gta-xvi .hover\\:glow-pink:hover {
  box-shadow: 0 0 0 1px hsl(var(--gta-neon) / 0.45), 0 0 32px -8px hsl(var(--gta-neon) / 0.75);
}
.gta-xvi .glow-cyan {
  box-shadow: 0 0 0 1px hsl(var(--gta-aqua) / 0.45), 0 0 32px -8px hsl(var(--gta-aqua) / 0.75);
}

@keyframes gta-logo-shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
.gta-xvi .logo-dynamic {
  background-image: linear-gradient(100deg,
    hsl(var(--gta-fg)) 0%, hsl(var(--gta-neon)) 26%, hsl(var(--gta-fg)) 42%,
    hsl(var(--gta-sunset)) 62%, hsl(var(--gta-aqua)) 82%, hsl(var(--gta-fg)) 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: gta-logo-shimmer 6s linear infinite;
}
@keyframes gta-badge-pulse {
  0%, 100% { box-shadow: 0 0 0 1px hsl(var(--gta-neon) / 0.55), 0 0 16px -6px hsl(var(--gta-neon) / 0.7); }
  50% { box-shadow: 0 0 0 1px hsl(var(--gta-neon) / 0.95), 0 0 34px -2px hsl(var(--gta-neon) / 0.95); }
}
.gta-xvi .logo-badge-dynamic { animation: gta-badge-pulse 2.6s ease-in-out infinite; }

.gta-xvi .grid-lines {
  background-image: linear-gradient(to right, hsl(var(--gta-neon) / 0.35) 1px, transparent 1px),
    linear-gradient(to bottom, hsl(var(--gta-neon) / 0.35) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(ellipse at 50% 30%, black 20%, transparent 78%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 30%, black 20%, transparent 78%);
}

.gta-xvi .standby-title { font-size: clamp(2.5rem, 18vw, 5.5rem); line-height: 0.86; }
.gta-xvi .standby-badge {
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 9999px;
  border: 1px solid hsl(var(--gta-neon) / 0.7);
  background: hsl(var(--gta-neon) / 0.16);
  padding: 0.15rem 0.6rem;
  font-family: var(--gta-font-display);
  font-size: 0.65rem; letter-spacing: 0.24em; text-indent: 0.24em;
  color: #fff;
  animation: gta-badge-pulse 2.6s ease-in-out infinite;
}

@keyframes gta-toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.gta-xvi .gta-toast { animation: gta-toast-in 0.25s ease-out; }

.gta-xvi .hero-video-band { height: 46vh; min-height: 240px; }
@media (min-width: 640px) { .gta-xvi .hero-video-band { height: 58vh; } }
@media (min-width: 1024px) { .gta-xvi .hero-video-band { height: 66vh; } }
@media (max-width: 430px) {
  .gta-xvi .hero-video-band { height: 40vh; min-height: 210px; }
  .gta-xvi .vice-title, .gta-xvi .xvi-watermark { -webkit-text-stroke-width: 2px; }
  .gta-xvi .vice-headline { text-shadow: 0 4px 0 rgba(0,0,0,0.4), 0 0 28px hsl(var(--gta-neon) / 0.35); }
}
@media (max-height: 500px) and (orientation: landscape) {
  .gta-xvi .hero-video-band { height: 86vh; min-height: 0; }
}
`;

function GtaStyles() {
  return <style dangerouslySetInnerHTML={{ __html: GTA_CSS }} />;
}

function GtaShell({ as: Tag = "div", className, children }) {
  return (
    <Tag className={cx("gta-xvi", className)}>
      <GtaStyles />
      {children}
    </Tag>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Shared bits                                                               */
/* ────────────────────────────────────────────────────────────────────────── */

function Logo({ size = "md" }) {
  const text = size === "lg" ? "text-2xl" : "text-xl";
  return (
    <>
      <span className={cx("logo-dynamic font-display leading-none", text)}>GTA</span>
      <span
        className={cx(
          "logo-badge-dynamic rounded border border-neon/70 bg-neon/15 font-display leading-none text-white",
          size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-xs",
        )}
      >
        XVI
      </span>
    </>
  );
}

function Img({ className, ...props }) {
  return <img loading="lazy" decoding="async" className={cx("object-cover", className)} {...props} />;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Landing sections                                                          */
/* ────────────────────────────────────────────────────────────────────────── */

function SiteNav({ links }) {
  const nav = [
    { label: "Pipeline", href: "#pipeline" },
    { label: "Inventory", href: "#inventory" },
    { label: "Team Chat", href: OASIS_URL, external: true },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-night/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2.5">
          <Logo />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.external ? EXTERNAL : {})}
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={links.standby}
            aria-label="Switch to standby mode"
            title="Standby mode"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/60 transition-colors hover:border-aqua/60 hover:text-white"
          >
            <MonitorSmartphone className="h-4 w-4" />
          </a>
          <a
            href={links.login}
            aria-label="Log in to the campaign desk"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70 transition-colors hover:border-aqua/60 hover:text-white sm:px-4 sm:text-[11px]"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Log in</span>
          </a>
          <a
            href={links.campaigns}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon to-sunset px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-transform hover:scale-[1.03] sm:px-5 sm:text-[11px]"
          >
            <Rocket className="h-3.5 w-3.5" />
            Launch Campaign
          </a>
        </div>
      </div>
    </header>
  );
}

function HeroVideo() {
  return (
    <section className="relative mt-16 overflow-hidden border-b border-white/10 bg-night">
      <video
        className="hero-video-band w-full object-cover"
        src={HERO_VIDEO_URL}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="GTA XVI out-of-home advertising reel"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-night/25 to-night/15" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full bg-gradient-to-l from-night/95 via-night/40 to-transparent sm:w-4/5" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night via-night/50 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 flex justify-end px-4 pb-5 sm:px-8 sm:pb-8 lg:px-12 lg:pb-10">
        <div className="max-w-lg text-right sm:max-w-xl">
          <p className="flex items-center justify-end gap-2 text-[8px] font-bold uppercase tracking-[0.24em] text-aqua sm:gap-2.5 sm:text-[9px] sm:tracking-[0.3em]">
            <span className="h-px w-8 bg-aqua/70 sm:w-10" />
            OOH // Upper Funnel
          </p>
          <h2 className="vice-headline mt-2 text-[6.6vw] leading-[0.94] text-white sm:mt-3 sm:text-4xl lg:text-5xl">
            Hyper-targeting <span className="text-neon">Out Of Home</span> &amp; The Upper Funnel
          </h2>
        </div>
      </div>
    </section>
  );
}

function Hero({ links }) {
  return (
    <section id="top" className="relative overflow-hidden pb-12 pt-24 sm:pb-20 sm:pt-32">
      <div className="pointer-events-none absolute inset-0">
        <Img
          src={HERO_ART}
          alt="Synthwave city skyline at dusk with giant digital billboards"
          loading="eager"
          className="h-full w-full opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night/65 via-night/45 to-night" />
        <div className="grid-lines absolute inset-0 opacity-20" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.28em] text-white/70 backdrop-blur sm:text-[10px]">
            <Radio className="h-3 w-3 text-aqua" />
            Agentic OOH Network // Live
          </span>

          <div className="relative mt-6">
            <span
              aria-hidden="true"
              className="xvi-watermark pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[15rem] leading-none tracking-[0.04em] sm:text-[25rem] lg:text-[29rem]"
            >
              XVI
            </span>
            <h1 className="vice-title relative text-[19vw] leading-[0.85] text-white sm:text-8xl lg:text-[9.5rem]">
              GTA XVI
            </h1>
          </div>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
            <span className="font-semibold text-white">Gear To AdTECH x Velocity Infinity</span> —
            Autonomous OOH campaign funnels at street speed.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={links.campaigns}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neon via-sunset to-neon px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:brightness-110 sm:w-auto"
            >
              Launch Campaign
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#pipeline"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white/80 backdrop-blur transition hover:border-aqua/60 hover:text-white sm:w-auto"
            >
              See the agent funnel
            </a>
          </div>
        </div>

        <PromptSandbox />

        <dl className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center backdrop-blur"
            >
              <dt className="font-display text-xl text-white sm:text-2xl">{stat.value}</dt>
              <dd className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/45 sm:text-[10px]">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ── Prompt-to-Billboard sandbox ─────────────────────────────────────────── */

function PromptSandbox() {
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState("idle");
  const [step, setStep] = useState(-1);
  const [campaign, setCampaign] = useState(null);
  const [impressions, setImpressions] = useState(0);

  useEffect(() => {
    if (status !== "running") return undefined;
    const timers = [
      setTimeout(() => setStep(0), 400),
      setTimeout(() => setStep(1), 1100),
      setTimeout(() => setStep(2), 1800),
      setTimeout(() => setStatus("awaiting"), 2500),
    ];
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [status]);

  useEffect(() => {
    if (status !== "live" || !campaign) return undefined;
    setImpressions(campaign.impressions);
    const ticker = setInterval(() => {
      setImpressions((value) => value + 180 + Math.floor(Math.random() * 420));
    }, 1000);
    return () => clearInterval(ticker);
  }, [status, campaign]);

  const deploy = (event) => {
    event.preventDefault();
    const text = prompt.trim() || "Launch iced coffee in Times Square";
    setPrompt(text);
    setCampaign(buildCampaign(text));
    setStep(-1);
    setImpressions(0);
    setStatus("running");
  };

  const busy = status === "running";

  return (
    <div
      id="sandbox"
      className="relative mt-12 scroll-mt-24 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl sm:p-6 lg:p-8"
    >
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-neon/25 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-aqua/20 blur-[100px]" />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-aqua sm:text-[10px]">
              Prompt-to-Billboard Sandbox
            </p>
            <h2 className="mt-1 font-display text-xl text-white sm:text-3xl">
              Type a goal. Agents take the street.
            </h2>
          </div>
          <span className="rounded-full border border-white/15 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">
            Oasis war room
          </span>
        </div>

        <form onSubmit={deploy} className="mt-5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Sparkles className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neon" />
            <input
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              maxLength={90}
              placeholder="Launch iced coffee in Times Square"
              aria-label="Campaign goal"
              className="w-full rounded-full border border-white/15 bg-night/70 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-neon/70 focus:ring-2 focus:ring-neon/30"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neon via-sunset to-neon px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            {busy ? "Deploying" : "Deploy Agents"}
          </button>
        </form>

        {campaign && (
          <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
            <div className="space-y-4">
              <BillboardMock campaign={campaign} live={status === "live"} />
              {(status === "awaiting" || status === "live") && (
                <SlackApprovalCard campaign={campaign} status={status} onApprove={() => setStatus("live")} />
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-night/50 p-4 sm:p-5">
              <SandboxMetrics campaign={campaign} status={status} impressions={impressions} />
              <AgentPipeline step={step} status={status} />
              <p className="mt-4 text-[10px] leading-relaxed text-white/40">{SANDBOX_NOTES[status]}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BillboardMock({ campaign, live }) {
  return (
    <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-neon/30 bg-night">
      <Img
        src={BILLBOARD_CANVAS}
        alt="Night street with a digital billboard showing the generated campaign"
        className="absolute inset-0 h-full w-full"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/25 to-transparent" />

      <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-night/70 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur">
        <span className={cx("h-1.5 w-1.5 rounded-full", live ? "bg-aqua" : "animate-pulse bg-sunset")} />
        {live ? "Live" : "Syncing"}
      </div>
      <div className="absolute right-3 top-3 rounded-full border border-white/15 bg-night/60 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-white/60 backdrop-blur">
        1080 × 1920 // 6s
      </div>

      <div className="absolute inset-0 flex items-center justify-center p-6">
        <div className="w-full max-w-[280px] rounded-xl border-2 border-white/50 bg-gradient-to-br from-neon via-sunset to-aqua p-4 text-center shadow-2xl">
          <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-white/85">GTA XVI // OOH</p>
          <p
            className="mt-1.5 font-display text-2xl leading-[0.95] text-white"
            style={{ textShadow: "0 3px 0 rgba(0,0,0,0.35)" }}
          >
            {campaign.brand}
          </p>
          <p className="mt-2 text-[8px] font-bold uppercase tracking-[0.22em] text-white/90">{campaign.city}</p>
        </div>
      </div>

      <p className="absolute bottom-3 left-3 right-3 truncate text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
        Route locked by agents // {campaign.screens} screens
      </p>
    </div>
  );
}

function SlackApprovalCard({ campaign, status, onApprove }) {
  const approved = status === "live";
  const rows = buildApprovalPayload(campaign);

  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-2xl border bg-night/70 p-4 backdrop-blur-xl transition-colors",
        approved ? "border-aqua/50" : "border-sunset/50",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
          <Hash className="h-3 w-3 text-aqua" />
          oasis-gtm-war-room
        </p>
        <span
          className={cx(
            "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[8px] font-bold uppercase tracking-[0.16em]",
            approved
              ? "border-aqua/60 bg-aqua/15 text-aqua"
              : "animate-pulse border-sunset/60 bg-sunset/15 text-sunset",
          )}
        >
          {approved ? <Check className="h-2.5 w-2.5" /> : <Pause className="h-2.5 w-2.5" />}
          {approved ? "Live on street" : "Awaiting Oasis Slack approval"}
        </span>
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] text-white/45">
        <Send className="h-3 w-3 text-neon" />
        Payload sent to Oasis teammate
        <span className="font-semibold text-white">{OASIS_TEAMMATE}</span>
      </p>

      <dl className="mt-3 space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 font-mono text-[10px]">
        {rows.map(([key, value]) => (
          <div key={key} className="flex items-baseline justify-between gap-3">
            <dt className="shrink-0 text-white/35">{key}</dt>
            <dd className="truncate text-right text-white/80">{value}</dd>
          </div>
        ))}
      </dl>

      <button
        type="button"
        onClick={onApprove}
        disabled={approved}
        className={cx(
          "mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] transition",
          approved
            ? "cursor-default border border-aqua/50 bg-aqua/10 text-aqua"
            : "bg-gradient-to-r from-neon via-sunset to-neon text-white hover:brightness-110",
        )}
      >
        {approved ? <Check className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
        {approved ? "Approved in Slack — live on street" : "Simulate Slack Approval"}
      </button>
    </div>
  );
}

function Metric({ label, value, accent }) {
  return (
    <div className="rounded-xl border border-white/10 bg-night/60 px-3 py-2.5">
      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/40">{label}</p>
      <p className={cx("mt-1 font-display text-lg", accent ? "text-aqua" : "text-white")}>{value}</p>
    </div>
  );
}

function SandboxMetrics({ campaign, status, impressions }) {
  const live = status === "live";
  const staged = status !== "running";

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-white/45">Campaign telemetry</p>
        {live && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/50 bg-aqua/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-aqua">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" />
            Live
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Metric label="Live impressions" value={live ? formatCount(impressions) : "—"} accent={live} />
        <Metric label="Avg. CPM" value={staged ? `$${campaign.cpm}` : "—"} />
        <Metric label="Screens booked" value={staged ? campaign.screens : "—"} />
        <Metric label="Projected lift" value={staged ? `+${campaign.lift}%` : "—"} />
      </div>
    </div>
  );
}

function AgentPipeline({ step, status }) {
  const settled = status === "awaiting" || status === "live";

  return (
    <ul className="mt-5 space-y-3">
      {OASIS_AGENTS.map((agent, index) => {
        const done = status === "live" || (settled && index < 2) || (!settled && step > index);
        const active = status === "running" && step === index;
        const paused = status === "awaiting" && index === 2;

        return (
          <li key={agent.id} className="flex items-start gap-2.5">
            <span
              className={cx(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                done
                  ? "border-aqua/60 bg-aqua/15 text-aqua"
                  : paused || active
                    ? "border-sunset/60 bg-sunset/15 text-sunset"
                    : "border-white/15 text-white/30",
              )}
            >
              {done ? (
                <Check className="h-3 w-3" />
              ) : paused ? (
                <Pause className="h-2.5 w-2.5" />
              ) : active ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <span className="h-1 w-1 rounded-full bg-current" />
              )}
            </span>

            <div className="min-w-0">
              <p
                className={cx(
                  "text-[11px] font-semibold",
                  done ? "text-white" : active || paused ? "text-white/85" : "text-white/35",
                )}
              >
                {agent.name}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-white/40">{agent.task}</p>

              {paused && (
                <span className="mt-1.5 inline-flex animate-pulse items-center gap-1.5 rounded-full border border-sunset/60 bg-sunset/15 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.16em] text-sunset">
                  <Pause className="h-2.5 w-2.5" />
                  Awaiting Oasis Slack approval
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Pipeline ────────────────────────────────────────────────────────────── */

function Pipeline() {
  return (
    <section id="pipeline" className="relative scroll-mt-24 border-t border-white/10 py-14 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-neon">The agentic funnel</p>
          <h2 className="vice-title mt-3 text-4xl text-white sm:text-5xl lg:text-6xl">
            Three moves. Zero media buyers.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/60 sm:text-base">
            One brief in. Autonomous agents scout the street, fit the creative and buy the impressions
            before a human would have opened a rate card.
          </p>
        </div>

        <div className="relative mt-12 grid gap-5 md:grid-cols-3">
          <div className="pointer-events-none absolute inset-x-6 top-14 hidden h-px bg-gradient-to-r from-transparent via-neon/60 to-transparent md:block" />

          {PIPELINE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.n}
                className="hover:glow-pink group relative rounded-2xl border border-white/[0.12] bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-1 hover:border-neon/60 hover:bg-white/[0.06]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-neon/40 bg-neon/10 text-neon">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-2xl text-white/15 transition-colors group-hover:text-neon/70">
                    {step.n}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl text-white sm:text-2xl">
                  <span className="text-neon">{step.n}</span> // {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white/55">{step.copy}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {step.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/[0.12] bg-night/60 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/50"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ── Inventory ───────────────────────────────────────────────────────────── */

function Inventory() {
  const [selectedId, setSelectedId] = useState(PLACEMENTS[0].id);
  const selected = PLACEMENTS.find((item) => item.id === selectedId);

  return (
    <section id="inventory" className="relative scroll-mt-24 border-t border-white/10 py-14 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-aqua">Live OOH inventory</p>
            <h2 className="vice-title mt-3 text-4xl text-white sm:text-5xl lg:text-6xl">
              Screens on the street right now
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-aqua/40 bg-aqua/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-aqua">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" />
            Telemetry streaming
          </span>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLACEMENTS.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-pressed={active}
                className={cx(
                  "group overflow-hidden rounded-2xl border bg-white/[0.03] text-left transition duration-300",
                  active ? "glow-pink border-neon/70" : "border-white/[0.12] hover:-translate-y-1 hover:border-white/30",
                )}
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Img
                    src={item.image}
                    alt={item.name}
                    className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-night via-night/10 to-transparent" />
                  <span
                    className={cx(
                      "absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.2em] backdrop-blur",
                      PLACEMENT_BADGE[item.status],
                    )}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-display text-lg text-white">{item.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">
                    <MapPin className="h-3 w-3" />
                    {item.location}
                  </p>

                  <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
                    {item.stats.map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/35">{label}</dt>
                        <dd className="mt-0.5 font-display text-sm text-white">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-neon">
              {selected.status} // {selected.name}
            </p>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/60">{selected.detail}</p>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <span className="font-display text-lg text-white">{selected.price}</span>
            <a
              href={OASIS_URL}
              {...EXTERNAL}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-neon to-sunset px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:brightness-110"
            >
              Talk to agents
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Oasis telemetry ─────────────────────────────────────────────────────── */

function OasisAgentStream() {
  const [lines, setLines] = useState(FEED);
  const cursor = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = FEED_QUEUE[cursor.current % FEED_QUEUE.length];
      cursor.current += 1;
      setLines((previous) => [...previous.slice(-4), next]);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-aqua/25 bg-night/70 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-neon/70" />
            <span className="h-2 w-2 rounded-full bg-sunset/70" />
            <span className="h-2 w-2 rounded-full bg-aqua/70" />
          </span>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">oasis-telemetry.log</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/50 bg-aqua/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-aqua">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" />
          Live
        </span>
      </div>

      <div className="space-y-2.5 p-4 font-mono text-[10px] leading-relaxed sm:p-5">
        {lines.map(([time, agent, text], index) => (
          <p key={`${time}-${index}`} className="flex flex-wrap gap-x-2 gap-y-0.5">
            <span className="shrink-0 text-aqua/60">{time}</span>
            <span className="shrink-0 text-white/25">—</span>
            <span className={cx("shrink-0 font-semibold", FEED_TONE[agent])}>{agent}</span>
            <span className="text-white/55">{text}</span>
          </p>
        ))}
        <p className="flex items-center gap-2 text-white/30">
          <span className="text-neon">›</span>
          <span className="h-3 w-1.5 animate-pulse bg-aqua/80" />
        </p>
      </div>
    </div>
  );
}

function OasisPlaybook() {
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(false), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div className="flex flex-col rounded-2xl border border-neon/25 bg-night/70 p-4 backdrop-blur-xl sm:p-5">
      <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-neon">1-Click Oasis Playbook Builder</p>
      <h3 className="mt-2 font-display text-xl leading-tight text-white sm:text-2xl">
        Every campaign becomes a repeatable play
      </h3>
      <p className="mt-2 text-[11px] leading-relaxed text-white/50">
        When a campaign goes live, Oasis writes the whole run — scouting, creative, bids and Slack approvals —
        into a playbook the next launch can execute in one click.
      </p>

      <ul className="mt-4 space-y-2">
        {PLAYBOOKS.map((playbook) => (
          <li
            key={playbook.name}
            className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
          >
            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua" />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-white">{playbook.name}</p>
              <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-white/35">{playbook.meta}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-auto space-y-2 pt-4">
        <a
          href={OASIS_URL}
          {...EXTERNAL}
          onClick={() => setToast(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neon via-sunset to-neon px-4 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:brightness-110"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Save Campaign as Oasis Playbook
        </a>
        <a
          href={OASIS_URL}
          {...EXTERNAL}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60 transition hover:border-aqua/60 hover:text-white"
        >
          Launch via Oasis
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {toast && (
        <div
          role="status"
          className="gta-toast fixed bottom-20 left-1/2 z-50 w-[min(92vw,360px)] -translate-x-1/2 rounded-xl border border-aqua/40 bg-night/95 px-4 py-3 shadow-2xl backdrop-blur-xl"
        >
          <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
            <Check className="h-3.5 w-3.5 text-aqua" />
            Campaign saved as an Oasis Playbook
          </p>
          <p className="mt-0.5 pl-5 text-[11px] text-white/55">Opening GTA XVI in Oasis to finish the handoff.</p>
        </div>
      )}
    </div>
  );
}

function OasisTelemetry() {
  return (
    <section id="oasis" className="relative scroll-mt-24 overflow-hidden border-t border-white/10 py-14 sm:py-24">
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-neon/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-aqua/15 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-aqua">
              Powered by Oasis // Autonomous agent ops
            </p>
            <h2 className="vice-title mt-3 text-4xl text-white sm:text-5xl lg:text-6xl">
              The war room behind every screen
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              GTA XVI runs on Oasis. Agents scout, create and bid in parallel, then hand the final call to a
              human in Slack — and log the whole run as a reusable playbook.
            </p>
          </div>
          <a
            href={OASIS_URL}
            {...EXTERNAL}
            className="inline-flex items-center gap-1.5 rounded-full border border-aqua/50 bg-aqua/10 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-aqua transition hover:bg-aqua/20"
          >
            Talk to agents
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <OasisAgentStream />
          <OasisPlaybook />
        </div>
      </div>
    </section>
  );
}

/* ── Footer & floating pill ──────────────────────────────────────────────── */

function VenmoDonate() {
  return (
    <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] p-5 sm:p-6">
      <div className="flex flex-wrap items-start gap-3 sm:flex-nowrap sm:gap-4">
        <a
          href={VENMO_URL}
          {...EXTERNAL}
          aria-label="Open Venmo profile @beau_moldenhauer"
          className="shrink-0 rounded-xl bg-white p-2 transition-transform hover:scale-[1.03]"
        >
          <img
            src={QR_SRC}
            alt="QR code to Venmo @beau_moldenhauer"
            width={96}
            height={96}
            loading="lazy"
            className="h-16 w-16 sm:h-24 sm:w-24"
          />
        </a>

        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-neon">Support the build</p>
          <p className="mt-2 text-[13px] leading-relaxed text-white/70">
            Donate to my SMB &amp; my future apps through Venmo:{" "}
            <a
              href={VENMO_URL}
              {...EXTERNAL}
              className="font-semibold text-white underline decoration-neon/60 underline-offset-4 transition-colors hover:text-aqua"
            >
              @beau_moldenhauer
            </a>
          </p>
          <a
            href={VENMO_URL}
            {...EXTERNAL}
            className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/55 transition-colors hover:text-aqua"
          >
            Scan or tap to open Venmo
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

function SiteFooter({ links }) {
  return (
    <footer className="border-t border-white/10 bg-night">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pb-14 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
          <div>
            <a href="#top" className="inline-flex items-center gap-2.5">
              <Logo size="lg" />
            </a>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-white/55">
              Gear To AdTECH x Velocity Infinity — agentic out-of-home advertising, planned and launched by Oasis
              agents.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
              <a href="#pipeline" className="transition-colors hover:text-white">
                Pipeline
              </a>
              <a href="#inventory" className="transition-colors hover:text-white">
                Inventory
              </a>
              <a href={OASIS_URL} {...EXTERNAL} className="inline-flex items-center gap-1 transition-colors hover:text-aqua">
                Team Chat
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a href={links.widget} className="inline-flex items-center gap-1 transition-colors hover:text-aqua">
                <Smartphone className="h-3 w-3" />
                Mobile Widget
              </a>
              <a
                href={SOLUTIONS_URL}
                {...EXTERNAL}
                className="inline-flex items-center gap-1 transition-colors hover:text-aqua"
              >
                Bob2B Solutions Architect
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <VenmoDonate />
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-white/40">Engineering Team · Built by</p>
            <p className="mt-1.5 text-[12px] font-semibold text-white/70">{TEAM.join(" · ")}</p>
          </div>
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/35">© 2026 GTA XVI</p>
        </div>
      </div>
    </footer>
  );
}

function OasisPill() {
  return (
    <a
      href={OASIS_URL}
      {...EXTERNAL}
      className="glow-pink fixed bottom-4 right-3 z-40 inline-flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-full border border-neon/60 bg-night/90 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-xl transition-transform hover:scale-105 sm:bottom-7 sm:right-6 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[11px] sm:tracking-[0.14em]"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
      </span>
      <MessagesSquare className="hidden h-4 w-4 shrink-0 text-emerald-400 sm:block" />
      <span className="truncate sm:hidden">Oasis</span>
      <span className="hidden truncate sm:inline">Live in Oasis // Team Chat</span>
    </a>
  );
}

function HomeScreenHint() {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-aqua">Add to Home Screen</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/75">iOS · Safari</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-white/50">
            Tap Share, then “Add to Home Screen”. The widget opens full screen, and a long-press on the icon shows
            Widget, Campaign and Inventory.
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/75">Android · Chrome</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-white/50">
            Open the menu, tap “Install app” or “Add to Home screen”. Long-press the icon for the same quick
            shortcuts.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Pages                                                                     */
/* ────────────────────────────────────────────────────────────────────────── */

export function GtaLanding({ links = GTA_LINKS }) {
  const l = { ...GTA_LINKS, ...links };
  return (
    <GtaShell className="min-h-screen w-full">
      <SiteNav links={l} />
      <main>
        <HeroVideo />
        <Hero links={l} />
        <Pipeline />
        <Inventory />
        <OasisTelemetry />
      </main>
      <SiteFooter links={l} />
      <OasisPill />
    </GtaShell>
  );
}

export function GtaStandby({ links = GTA_LINKS }) {
  const l = { ...GTA_LINKS, ...links };
  return (
    <GtaShell as="main" className="relative isolate min-h-[100svh] w-full overflow-hidden">
      <video
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        src={HERO_VIDEO_URL}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label="GTA XVI standby reel"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-night/90 via-night/30 to-night/15" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-night via-night/55 to-transparent" />

      <header className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4 sm:p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/40 bg-night/60 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-aqua backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" />
          Standby
        </span>
        <a
          href={l.home}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-night/60 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.18em] text-white/60 backdrop-blur transition-colors hover:text-white"
        >
          <Maximize2 className="h-2.5 w-2.5" />
          Full site
        </a>
      </header>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-end gap-2 p-4 pb-6 text-right sm:p-6 sm:pb-8">
        <a
          href={LIVE_SITE_URL}
          {...EXTERNAL}
          aria-label="Open the live GTA XVI experience"
          className="group flex flex-col items-end"
        >
          <span className="standby-badge">XVI</span>
          <span className="vice-title standby-title mt-2 block text-white transition-transform group-hover:scale-[1.02]">
            GTA XVI
          </span>
        </a>
        <p className="text-[8px] font-semibold uppercase leading-relaxed tracking-[0.22em] text-white/60">
          Gear To AdTECH x Velocity Infinity
        </p>
        <a
          href={LIVE_SITE_URL}
          {...EXTERNAL}
          className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-neon to-sunset px-4 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white transition hover:brightness-110"
        >
          Launch experience
          <ArrowUpRight className="h-3 w-3" />
        </a>
        <a
          href={OASIS_URL}
          {...EXTERNAL}
          className="inline-flex items-center gap-1.5 rounded-full border border-neon/50 bg-night/60 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-white/85 backdrop-blur transition-colors hover:text-white"
        >
          <MessagesSquare className="h-3 w-3 text-emerald-400" />
          Live in Oasis // Team Chat
        </a>
      </div>
    </GtaShell>
  );
}

export function GtaWidget({ links = GTA_LINKS }) {
  const l = { ...GTA_LINKS, ...links };
  return (
    <GtaShell className="min-h-screen px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md space-y-4">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size="sm" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/40 bg-aqua/10 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-aqua">
            <Radio className="h-2.5 w-2.5" />
            Live
          </span>
        </header>

        <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4">
          <p className="text-[8px] font-bold uppercase tracking-[0.26em] text-white/40">Network today</p>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            {WIDGET_STATS.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/10 bg-night/60 px-3 py-2.5">
                <dt className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/40">{stat.label}</dt>
                <dd className={cx("mt-0.5 font-display text-xl leading-none", stat.accent)}>{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 flex h-12 items-end gap-1.5">
            {WIDGET_BARS.map((height, index) => (
              <span
                key={index}
                style={{ height: `${height}%` }}
                className="flex-1 rounded-sm bg-gradient-to-t from-neon/30 to-aqua/80"
              />
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4">
          <p className="text-[8px] font-bold uppercase tracking-[0.26em] text-white/40">Oasis agents</p>
          <ul className="mt-3 space-y-2.5">
            {WIDGET_AGENTS.map((agent) => (
              <li key={agent.name} className="flex items-center gap-2.5">
                <span className={cx("h-1.5 w-1.5 shrink-0 rounded-full", agent.dot)} />
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{agent.name}</span>
                <span className="ml-auto truncate text-[11px] text-white/45">{agent.state}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={l.campaigns}
            className="rounded-xl bg-gradient-to-r from-neon to-sunset px-3 py-3 text-center text-[10px] font-bold uppercase tracking-[0.14em] text-white"
          >
            Launch campaign
          </a>
          <a
            href={OASIS_URL}
            {...EXTERNAL}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-aqua/40 bg-aqua/10 px-3 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-aqua"
          >
            Team chat
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        <HomeScreenHint />

        <a
          href={l.home}
          className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-white"
        >
          <ScanLine className="h-3 w-3" />
          Open full site
        </a>
      </div>
    </GtaShell>
  );
}

export default function GtaXviApp({ view = "landing", links = GTA_LINKS }) {
  if (view === "standby") return <GtaStandby links={links} />;
  if (view === "widget") return <GtaWidget links={links} />;
  return <GtaLanding links={links} />;
}