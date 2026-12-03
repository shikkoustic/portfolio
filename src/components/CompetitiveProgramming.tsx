"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PageFlip as PageFlipInstance } from "page-flip";
import {
  cpPlatforms,
  CPBadgeItem,
  dsaTelemetryFallback,
  TierProgress,
} from "@/data/cp";
import type { CodolioSummary, PlatformStats } from "@/app/api/cp-stats/route";

type LiveResponse = {
  leetcode: PlatformStats;
  codechef: PlatformStats;
  codeforces: PlatformStats;
  codolio?: CodolioSummary | null;
  fetchedAt?: string;
};

const LIVE_KEY: Record<
  string,
  keyof Pick<LiveResponse, "leetcode" | "codechef" | "codeforces">
> = {
  LeetCode: "leetcode",
  CodeChef: "codechef",
  Codeforces: "codeforces",
};

const BARCODE_BARS = [
  3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 4, 1, 2, 1,
  3, 1, 2, 1, 2, 3,
];

const BARCODE_RECTS = BARCODE_BARS.reduce<{ x: number; w: number; draw: boolean }[]>(
  (acc, w, idx) => {
    const prev = acc[acc.length - 1];
    const startX = prev ? prev.x + prev.w + ((idx - 1) % 2 === 0 ? 1.5 : 1) : 0;
    acc.push({ x: startX, w, draw: idx % 2 === 0 });
    return acc;
  },
  [],
).filter((b) => b.draw);

function computeTierProgress(
  name: string,
  rating: number,
  fallback: TierProgress,
): TierProgress {
  if (name === "LeetCode") {
    if (rating < 1850) return { currentFloor: 1500, nextLabel: "Knight", nextTarget: 1850 };
    if (rating < 2200) return { currentFloor: 1850, nextLabel: "Guardian", nextTarget: 2200 };
    return { currentFloor: 2200, nextLabel: "Top 1% Tier", nextTarget: 2500 };
  }
  if (name === "CodeChef") {
    if (rating < 1400) return { currentFloor: 1000, nextLabel: "2★ Tier", nextTarget: 1400 };
    if (rating < 1600) return { currentFloor: 1400, nextLabel: "3★ Tier", nextTarget: 1600 };
    if (rating < 1800) return { currentFloor: 1600, nextLabel: "4★ Tier", nextTarget: 1800 };
    if (rating < 2000) return { currentFloor: 1800, nextLabel: "5★ Tier", nextTarget: 2000 };
    return { currentFloor: 2000, nextLabel: "6★ Tier", nextTarget: 2200 };
  }
  if (name === "Codeforces") {
    if (rating < 1200) return { currentFloor: 800, nextLabel: "Pupil", nextTarget: 1200 };
    if (rating < 1400) return { currentFloor: 1200, nextLabel: "Specialist", nextTarget: 1400 };
    if (rating < 1600) return { currentFloor: 1400, nextLabel: "Expert", nextTarget: 1600 };
    if (rating < 1900) return { currentFloor: 1600, nextLabel: "Cand. Master", nextTarget: 1900 };
    return { currentFloor: 1900, nextLabel: "Master", nextTarget: 2100 };
  }
  return fallback;
}

function MagazineBarcode() {
  return (
    <div className="inline-flex flex-col rounded-sm bg-white px-2.5 py-2 text-[#0A1628] shadow-md">
      <svg viewBox="0 0 88 26" className="h-6 w-20" aria-hidden>
        {BARCODE_RECTS.map((bar) => (
          <rect key={bar.x} x={bar.x} y={0} width={bar.w} height={26} fill="#0A1628" />
        ))}
      </svg>
      <div className="mt-0.5 flex justify-between font-mono text-[7px] font-bold tracking-[0.14em] text-[#0A1628]/80">
        <span>04</span>
        <span>2026</span>
        <span>1000+</span>
      </div>
    </div>
  );
}

/** Subtle visual paper curl at the bottom corner — passes drag/click directly into StPageFlip. */
function CornerCurl({
  side,
  dark = false,
}: {
  side: "left" | "right";
  dark?: boolean;
}) {
  const isRight = side === "right";
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute bottom-0 ${
        isRight ? "right-0" : "left-0"
      } z-20 block h-6 w-6 transition-all duration-300`}
      style={{
        background: isRight
          ? dark
            ? "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 48%, rgba(6,14,27,0.85) 52%)"
            : "linear-gradient(135deg, #DCE7F7 0%, #F8FBFF 47%, rgba(10,22,40,0.16) 51%, rgba(255,255,255,0) 65%)"
          : dark
          ? "linear-gradient(225deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 48%, rgba(6,14,27,0.85) 52%)"
          : "linear-gradient(225deg, #DCE7F7 0%, #F8FBFF 47%, rgba(10,22,40,0.16) 51%, rgba(255,255,255,0) 65%)",
        boxShadow: isRight
          ? "-2px -2px 6px rgba(10,22,40,0.14)"
          : "2px -2px 6px rgba(10,22,40,0.14)",
        borderTopLeftRadius: isRight ? "7px" : "0px",
        borderTopRightRadius: isRight ? "0px" : "7px",
      }}
    />
  );
}

export default function CompetitiveProgramming() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pagesSourceRef = useRef<HTMLDivElement>(null);
  const pageFlipRef = useRef<PageFlipInstance | null>(null);
  const closingBookRef = useRef(false);

  const [currentPage, setCurrentPage] = useState(0);
  const [visualPage, setVisualPage] = useState(0);
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("landscape");
  const [liveLcBadges, setLiveLcBadges] = useState<CPBadgeItem[]>([]);
  const [live, setLive] = useState<LiveResponse | null>(null);

  const fetchLatestPayloads = useCallback(async () => {
    const bust = Date.now();
    const [badgesRes, statsRes] = await Promise.all([
      fetch(`/api/lc-badges?t=${bust}`, { cache: "no-store" }),
      fetch(`/api/cp-stats?t=${bust}`, { cache: "no-store" }),
    ]);

    let nextBadges: CPBadgeItem[] | null = null;
    if (badgesRes.ok) {
      const badgeData = await badgesRes.json();
      if (Array.isArray(badgeData) && badgeData.length > 0) {
        nextBadges = badgeData.map((b) => {
          const iconUrl = b.icon?.startsWith("http")
            ? b.icon
            : `https://leetcode.com${b.icon}`;
          return {
            name: b.displayName || "Badge",
            icon: iconUrl,
            category: b.category,
            description: b.displayName,
          };
        });
      }
    }

    let nextStats: LiveResponse | null = null;
    if (statsRes.ok) {
      nextStats = await statsRes.json();
    }

    return { nextBadges, nextStats };
  }, []);

  useEffect(() => {
    let active = true;
    let lastFetchedAt = 0;

    const refresh = () => {
      lastFetchedAt = Date.now();
      fetchLatestPayloads()
        .then(({ nextBadges, nextStats }) => {
          if (!active) return;
          if (nextBadges) setLiveLcBadges(nextBadges);
          if (nextStats) setLive(nextStats);
        })
        .catch(() => {
          // Keeps fallback snapshot gracefully
        });
    };

    refresh();

    const onVisibility = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchedAt > 30_000
      ) {
        refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fetchLatestPayloads]);

  // Initialize StPageFlip cleanly with flexible soft-magazine page curl across all sheets
  useEffect(() => {
    let cancelled = false;
    let instance: PageFlipInstance | null = null;
    let hostEl: HTMLDivElement | null = null;
    let movedPages: HTMLElement[] = [];
    const sourceNode = pagesSourceRef.current;
    const wrapperNode = wrapperRef.current;

    if (!sourceNode || !wrapperNode) return;

    import("page-flip").then(({ PageFlip }) => {
      if (cancelled || !sourceNode || !wrapperNode) return;

      hostEl = document.createElement("div");
      hostEl.className = "mx-auto select-none cursor-grab active:cursor-grabbing";
      wrapperNode.appendChild(hostEl);

      movedPages = Array.from(sourceNode.children) as HTMLElement[];

      instance = new PageFlip(hostEl, {
        width: 470,
        height: 585,
        size: "stretch",
        minWidth: 300,
        maxWidth: 485,
        minHeight: 410,
        maxHeight: 610,
        drawShadow: true,
        maxShadowOpacity: 0.24,
        flippingTime: 680,
        usePortrait: true,
        startZIndex: 10,
        autoSize: true,
        showCover: true,
        mobileScrollSupport: false,
        clickEventForward: true,
        useMouseEvents: true,
        showPageCorners: false,
        swipeDistance: 15,
        disableFlipByClick: false,
      });

      type InternalFlipCalc = { getDirection?: () => number };

      const syncCenteringFromFlip = () => {
        if (!instance) return;
        const curr = instance.getCurrentPageIndex();
        const calc = (
          instance as unknown as {
            getFlipController?: () => { getCalculation?: () => InternalFlipCalc | null };
          }
        )
          .getFlipController?.()
          ?.getCalculation?.();
        const dir = calc?.getDirection?.();
        if (dir === undefined) {
          setVisualPage(curr);
          return;
        }
        if (curr === 0 && dir === 0) setVisualPage(1);
        else if (curr <= 2 && dir === 1) setVisualPage(0);
        else if (curr >= 3 && curr <= 4 && dir === 0) setVisualPage(5);
        else if (curr >= 5 && dir === 1) setVisualPage(3);
      };

      instance.on("init", (e) => {
        const data = e.data as { page?: number; mode?: "portrait" | "landscape" };
        if (typeof data?.page === "number") {
          setCurrentPage(data.page);
          setVisualPage(data.page);
        }
        if (data?.mode) setOrientation(data.mode);
      });

      instance.on("changeState", (e) => {
        if (e.data === "flipping" || e.data === "user_fold") {
          syncCenteringFromFlip();
        } else if (e.data === "read" && instance) {
          setVisualPage(instance.getCurrentPageIndex());
        }
      });

      instance.on("flip", (e) => {
        if (typeof e.data === "number") {
          setCurrentPage(e.data);
          setVisualPage(e.data);
        }
        if (closingBookRef.current) {
          if (typeof e.data === "number" && e.data > 0) {
            // Deferred: this fires inside the library's own onAnimateEnd callback,
            // before it resets its internal state back to "read" — starting a new
            // flip synchronously here is silently rejected.
            setTimeout(() => pageFlipRef.current?.flipPrev("bottom"), 0);
          } else {
            closingBookRef.current = false;
          }
        }
      });

      instance.on("changeOrientation", (e) => {
        if (e.data === "portrait" || e.data === "landscape") {
          setOrientation(e.data);
        }
      });

      instance.loadFromHTML(movedPages);

      // The library auto-assigns the cover (page 0) "hard" density when showCover
      // is set, which renders it as a single rigid page with no back-face bleed.
      // Forcing it to "soft" (like the inner spreads) makes it blend its own
      // front-face content through as a translucent "ghost" while flipping.
      // Leave the cover's density alone and only soften the inner pages.
      const pages = instance.getPageCollection().getPages();
      pages.forEach((pageObj, idx) => {
        if (idx !== 0) pageObj.setDensity("soft");
      });

      pageFlipRef.current = instance;
    });

    return () => {
      cancelled = true;
      pageFlipRef.current = null;
      if (instance) {
        for (const el of movedPages) {
          sourceNode.appendChild(el);
        }
        try {
          instance.destroy();
        } catch {
          // Ignore teardown race
        }
      } else if (hostEl) {
        hostEl.remove();
      }
    };
  }, []);

  const flipToPage = (target: number) => {
    const pf = pageFlipRef.current;
    if (!pf) return;
    if (target === pf.getCurrentPageIndex()) return;
    setCurrentPage(target);
    setVisualPage(target);
    pf.flip(target, "bottom");
  };

  // Closing the back cover jumps many pages back to the front cover. StPageFlip's
  // multi-page flip() teleports the internal spread pointer most of the way there
  // and only animates the last single step, flashing the nearest spread's content
  // for a frame. Chaining single-step flipPrev() calls instead animates through
  // every spread properly, with no teleport.
  const closeBook = () => {
    const pf = pageFlipRef.current;
    if (!pf || pf.getCurrentPageIndex() === 0) return;
    closingBookRef.current = true;
    pf.flipPrev("bottom");
  };

  const liveFor = (name: string): PlatformStats =>
    live ? live[LIVE_KEY[name]] : null;

  const lc = cpPlatforms[0];
  const cc = cpPlatforms[1];
  const cf = cpPlatforms[2];

  const lcRating = liveFor("LeetCode")?.rating ?? lc.rating;
  const lcRank = liveFor("LeetCode")?.rank ?? lc.rank;
  const lcSolved = liveFor("LeetCode")?.solved ?? lc.solved;
  const lcContests = liveFor("LeetCode")?.contests ?? lc.contests;
  const lcTier = computeTierProgress("LeetCode", lcRating, lc.tier);
  const lcTierPct = Math.max(
    8,
    Math.min(
      100,
      Math.round(
        ((lcRating - lcTier.currentFloor) /
          Math.max(lcTier.nextTarget - lcTier.currentFloor, 1)) *
          100,
      ),
    ),
  );
  const lcBadges = liveLcBadges.length > 0 ? liveLcBadges : lc.badges;
  const lcDiff = live?.leetcode?.difficulty ?? dsaTelemetryFallback.difficulty;

  const ccLive = liveFor("CodeChef");
  const ccRating = ccLive?.rating ?? cc.rating;
  const ccSolved = ccLive?.solved ?? cc.solved;
  const ccContests = ccLive?.contests ?? cc.contests;
  const ccStars = ccLive?.stars ?? 4;
  const ccDivision = ccLive?.division ?? "Div 2";
  const ccTier = computeTierProgress("CodeChef", ccRating, cc.tier);
  const ccTierPct = Math.max(
    8,
    Math.min(
      100,
      Math.round(
        ((ccRating - ccTier.currentFloor) /
          Math.max(ccTier.nextTarget - ccTier.currentFloor, 1)) *
          100,
      ),
    ),
  );
  const ccBadges =
    ccLive?.badges && ccLive.badges.length > 0
      ? ccLive.badges.slice(0, 3)
      : cc.badges;

  const cfLive = liveFor("Codeforces");
  const cfRating = cfLive?.rating ?? cf.rating;
  const cfRank = cfLive?.rank ?? cf.rank;
  const cfSolved = cfLive?.solved ?? cf.solved;
  const cfContests = cfLive?.contests ?? cf.contests;
  const cfTier = computeTierProgress("Codeforces", cfRating, cf.tier);
  const cfTierPct = Math.max(
    8,
    Math.min(
      100,
      Math.round(
        ((cfRating - cfTier.currentFloor) /
          Math.max(cfTier.nextTarget - cfTier.currentFloor, 1)) *
          100,
      ),
    ),
  );
  const cfHistory =
    cfLive?.history && cfLive.history.length >= 2
      ? cfLive.history
      : dsaTelemetryFallback.cfHistory;
  const cfGain =
    cfHistory.length >= 2
      ? cfHistory[cfHistory.length - 1].rating - cfHistory[0].rating
      : 1096;

  const gfgSolved = live?.codolio?.gfgSolved ?? dsaTelemetryFallback.gfgSolved;
  const totalQuestions =
    live?.codolio?.totalQuestions ??
    lcSolved + ccSolved + cfSolved + gfgSolved;
  const totalContests =
    live?.codolio?.totalContests ?? lcContests + ccContests + cfContests;
  const totalActiveDays =
    live?.codolio?.totalActiveDays ?? dsaTelemetryFallback.totalActiveDays;
  const maxStreak =
    live?.codolio?.maxStreak ??
    live?.leetcode?.streak ??
    dsaTelemetryFallback.streak;
  const topPct =
    live?.leetcode?.topPercentage ?? dsaTelemetryFallback.topPercentage;

  // Center single Front Cover (0) and single Back Cover (5) in sync with page flips
  const desktopShiftClass =
    orientation === "landscape"
      ? visualPage === 0
        ? "md:-translate-x-1/4"
        : visualPage >= 5
        ? "md:translate-x-1/4"
        : "md:translate-x-0"
      : "";

  return (
    <section
      id="cp"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden border-b border-line bg-cream px-4 pt-20 pb-6 sm:px-10 sm:pt-22 sm:pb-8"
    >
      {/* Subtle architectural paper grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.42]"
        style={{
          backgroundImage: "radial-gradient(#CBD8EC 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto w-full max-w-6xl">
        {/* Clean Minimal Section Header */}
        <div className="mb-4">
          <span className="text-xs uppercase tracking-[0.2em] text-ink-soft">
            ( Competitive Programming )
          </span>
          <h2 className="font-display mt-1 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            The Algo Archive
          </h2>
        </div>

        {/* Magazine Flipbook Host Stage */}
        <div className="relative flex w-full justify-center py-2">
          <div
            ref={wrapperRef}
            className={`w-full max-w-[970px] transition-transform duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${desktopShiftClass}`}
          />
        </div>

        {/* Offscreen Source Pages Moved Into StPageFlip */}
        <div ref={pagesSourceRef} className="hidden" aria-hidden>
          {/* ══════════════════════════════════════════════════
              PAGE 0: CODEX EDITORIAL FRONT COVER
             ══════════════════════════════════════════════════ */}
          <div className="relative h-full w-full overflow-hidden bg-[#060E1B] text-white">
            <img
              src="/cp/forbes-cover-art.jpg"
              alt="Verdict Collector Issue Cover"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,14,27,0.9) 0%, rgba(6,14,27,0.28) 38%, rgba(6,14,27,0.16) 66%, rgba(6,14,27,0.92) 100%)",
              }}
            />

            <CornerCurl side="right" dark />

            <div className="relative flex h-full flex-col justify-between p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b border-white/25 pb-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white/75">
                  <span>Issue № 04 · Dec 2026</span>
                  <span>Collector Edition</span>
                </div>

                <h3 className="font-editorial mt-2 text-center text-[50px] font-black leading-none tracking-tight text-white drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)] sm:text-[60px]">
                  VERDICT
                </h3>
                <div className="mt-1.5 flex items-center justify-center gap-2">
                  <span className="h-px flex-1 bg-white/30" />
                  <span className="rounded-sm bg-[#C81E2B] px-2.5 py-0.5 font-mono text-[8.5px] font-black uppercase tracking-[0.2em] text-white">
                    Shikhar · Algo &amp; DSA Edition
                  </span>
                  <span className="h-px flex-1 bg-white/30" />
                </div>

                <div className="mt-5 flex items-start justify-between gap-4">
                  <div className="max-w-[175px]">
                    <p className="font-mono text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#FCD34D]">
                      Cover Story
                    </p>
                    <p className="font-editorial mt-1 text-2xl font-bold leading-[1.08] text-white drop-shadow">
                      1000+ Problems.
                    </p>
                  </div>

                  <div className="border-r-2 border-[#C81E2B] pr-2.5 text-right">
                    <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#7DD3FC]">
                      Inside This Issue
                    </p>
                    <p className="mt-1 font-display text-[11px] font-bold leading-snug text-white">
                      LeetCode
                    </p>
                    <p className="font-display text-[11px] font-bold leading-snug text-white/90">
                      CodeChef
                    </p>
                    <p className="font-display text-[11px] font-bold leading-snug text-white/90">
                      Codeforces
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-end justify-between">
                <MagazineBarcode />
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              PAGE 1 (LEFT SPREAD 1): OVERALL STATS
             ══════════════════════════════════════════════════ */}
          <div className="relative h-full w-full overflow-hidden border border-[#B6CAE8] bg-gradient-to-br from-[#EAF2FE] via-[#E4EEFD] to-[#DAE7FA] text-[#0A1628] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.65)]">
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-10"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(10,22,40,0.14) 100%)",
              }}
            />

            <CornerCurl side="left" />

            <div className="relative flex h-full flex-col justify-between p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#0A1628] pb-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#1D4ED8]">Overall Telemetry</span>
                  <span className="text-[#334155]">1</span>
                </div>

                <h4 className="font-editorial mt-3 text-2xl font-black tracking-tight text-[#0A1628]">
                  By the Numbers
                </h4>

                {/* Hero Total Questions Callout */}
                <div className="mt-4 rounded-2xl border border-[#C3D4EC] bg-white p-4 shadow-[0_10px_24px_-14px_rgba(10,22,40,0.22)]">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#1D4ED8]">
                      Total Questions Solved
                    </span>
                    <span className="font-mono text-[9px] font-bold uppercase text-ink-soft">
                      4 Judges
                    </span>
                  </div>
                  <p className="font-display mt-1 text-5xl font-black leading-none tracking-tight text-[#0A1628]">
                    {totalQuestions.toLocaleString()}
                  </p>
                  <p className="mt-2 font-mono text-[10px] font-semibold text-ink-soft">
                    {lcSolved} LC · {ccSolved} CC · {cfSolved} CF · {gfgSolved} GFG
                  </p>
                </div>

                {/* 2x2 Overall Consistency Matrix */}
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-[#C7D7EE] bg-white p-3 shadow-xs">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                      Days Active
                    </p>
                    <p className="font-display mt-0.5 text-2xl font-black text-[#0284C7]">
                      {totalActiveDays}
                    </p>
                    <p className="text-[10px] text-ink-soft">Unique coding days</p>
                  </div>

                  <div className="rounded-xl border border-[#C7D7EE] bg-white p-3 shadow-xs">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                      Max Streak
                    </p>
                    <p className="font-display mt-0.5 text-2xl font-black text-[#059669]">
                      {maxStreak}d
                    </p>
                    <p className="text-[10px] text-ink-soft">Consecutive days</p>
                  </div>

                  <div className="rounded-xl border border-[#C7D7EE] bg-white p-3 shadow-xs">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                      Rated Contests
                    </p>
                    <p className="font-display mt-0.5 text-2xl font-black text-[#D97706]">
                      {totalContests}
                    </p>
                    <p className="text-[10px] text-ink-soft">
                      {lcContests} LC · {ccContests} CC · {cfContests} CF
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#C7D7EE] bg-white p-3 shadow-xs">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                      LC Global Standing
                    </p>
                    <p className="font-display mt-0.5 text-2xl font-black text-[#0A1628]">
                      Top {topPct}%
                    </p>
                    <p className="text-[10px] text-ink-soft">Knight Division</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#C4D5EE] pl-5 pt-2.5 font-mono text-[9.5px] text-[#334155]">
                <span>ISSUE № 04</span>
                <span>@{lc.handle}</span>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              PAGE 2 (RIGHT SPREAD 1): LEETCODE + ALL 10 BADGES
             ══════════════════════════════════════════════════ */}
          <div className="relative h-full w-full overflow-hidden border border-[#B6CAE8] bg-gradient-to-bl from-[#EAF2FE] via-[#E4EEFD] to-[#DAE7FA] text-[#0A1628] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.65)]">
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-10"
              style={{
                background:
                  "linear-gradient(270deg, transparent 0%, rgba(10,22,40,0.14) 100%)",
              }}
            />

            <CornerCurl side="right" />

            <div className="relative flex h-full flex-col justify-between p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#D97706] pb-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#B45309]">Platform 01 · LeetCode</span>
                  <span className="text-[#334155]">2</span>
                </div>

                {/* Rating Header + Knight Crest */}
                <div className="mt-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="rounded-full border border-amber-300 bg-white px-2.5 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider text-[#B45309] shadow-xs">
                      {lcRank} · Top {topPct}%
                    </span>
                    <p className="font-display mt-2 text-5xl font-black leading-none tracking-tight text-[#0A1628]">
                      {lcRating}
                    </p>
                    <p className="mt-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#334155]">
                      Peak Contest Rating
                    </p>
                  </div>

                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-200 bg-white shadow-sm">
                    <img
                      src={lc.featuredBadge.icon}
                      alt="Knight Badge"
                      className="h-10 w-10 object-contain"
                    />
                  </div>
                </div>

                {/* Tier Progress */}
                <div className="mt-3.5">
                  <div className="mb-1 flex items-center justify-between font-mono text-[9.5px] font-bold">
                    <span className="text-[#334155]">Next: {lcTier.nextLabel}</span>
                    <span className="text-[#B45309]">
                      {lcRating} / {lcTier.nextTarget}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-[#D97706]"
                      style={{ width: `${lcTierPct}%` }}
                    />
                  </div>
                </div>

                {/* Solved / Difficulty / Contests Strip */}
                <div className="mt-3.5 grid grid-cols-3 rounded-xl border border-[#C7D7EE] bg-white px-3 py-2 text-center shadow-xs">
                  <div>
                    <p className="font-display text-lg font-black text-[#0A1628]">{lcSolved}</p>
                    <p className="font-mono text-[8.5px] uppercase text-ink-soft">Solved</p>
                  </div>
                  <div className="border-x border-[#E5EEF9]">
                    <p className="font-display text-lg font-black text-[#0A1628]">{lcContests}</p>
                    <p className="font-mono text-[8.5px] uppercase text-ink-soft">Contests</p>
                  </div>
                  <div>
                    <p className="font-mono mt-0.5 text-[11px] font-extrabold text-[#0A1628]">
                      {lcDiff.easy}/{lcDiff.medium}/{lcDiff.hard}
                    </p>
                    <p className="font-mono text-[8.5px] uppercase text-ink-soft">E / M / H</p>
                  </div>
                </div>

                {/* All Earned Badges Folio */}
                <div className="mt-3">
                  <p className="mb-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#334155]">
                    Earned Badges ({lcBadges.length})
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {lcBadges.map((b, idx) => (
                      <div
                        key={b.name + idx}
                        className="flex flex-col items-center rounded-xl border border-[#C7D7EE] bg-white px-1.5 py-1 text-center shadow-xs"
                        title={b.description || b.name}
                      >
                        <img
                          src={b.icon}
                          alt={b.name}
                          className="h-6 w-6 object-contain"
                        />
                        <span className="mt-0.5 w-full truncate font-mono text-[7.5px] font-bold text-[#0A1628]">
                          {b.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#C4D5EE] pr-5 pt-2.5 font-mono text-[9.5px]">
                <a
                  href={lc.href}
                  target="_blank"
                  rel="noreferrer"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  className="font-bold uppercase tracking-wider text-[#1D4ED8] hover:underline"
                >
                  Open LeetCode ↗
                </a>
                <span className="text-[#334155]">@{lc.handle}</span>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              PAGE 3 (LEFT SPREAD 2): CODECHEF DOSSIER
             ══════════════════════════════════════════════════ */}
          <div className="relative h-full w-full overflow-hidden border border-[#B6CAE8] bg-gradient-to-br from-[#EAF2FE] via-[#E4EEFD] to-[#DAE7FA] text-[#0A1628] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.65)]">
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-10"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(10,22,40,0.14) 100%)",
              }}
            />

            <CornerCurl side="left" />

            <div className="relative flex h-full flex-col justify-between p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#4F46E5] pb-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#4338CA]">Platform 02 · CodeChef</span>
                  <span className="text-[#334155]">3</span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-5xl font-black leading-none tracking-tight text-[#0A1628]">
                      {ccRating}
                    </p>
                    <p className="mt-1.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#334155]">
                      Highest Rating
                    </p>
                  </div>

                  <div className="flex flex-col items-center rounded-2xl border border-indigo-200 bg-white px-3.5 py-2.5 shadow-sm">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: ccStars }).map((_, idx) => (
                        <span key={idx} className="text-base leading-none text-[#4F46E5]">
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="mt-1 font-mono text-[9px] font-extrabold uppercase text-[#3730A3]">
                      {ccDivision}
                    </span>
                  </div>
                </div>

                {/* Tier Progress */}
                <div className="mt-5">
                  <div className="mb-1 flex items-center justify-between font-mono text-[9.5px] font-bold">
                    <span className="text-[#334155]">Next: {ccTier.nextLabel}</span>
                    <span className="text-[#4338CA]">
                      {ccRating} / {ccTier.nextTarget}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-[#4F46E5]"
                      style={{ width: `${ccTierPct}%` }}
                    />
                  </div>
                </div>

                {/* Solved & Contests */}
                <div className="mt-4 grid grid-cols-2 rounded-xl border border-[#C7D7EE] bg-white px-3 py-2.5 text-center shadow-xs">
                  <div>
                    <p className="font-display text-lg font-black text-[#0A1628]">{ccSolved}</p>
                    <p className="font-mono text-[8.5px] uppercase text-ink-soft">Problems Solved</p>
                  </div>
                  <div className="border-l border-[#E5EEF9]">
                    <p className="font-display text-lg font-black text-[#0A1628]">{ccContests}</p>
                    <p className="font-mono text-[8.5px] uppercase text-ink-soft">Rated Starters</p>
                  </div>
                </div>

                {/* Official CodeChef Badges */}
                <div className="mt-4">
                  <p className="mb-2 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#334155]">
                    Earned Honors
                  </p>
                  <div className="flex flex-col gap-2">
                    {ccBadges.map((b) => (
                      <div
                        key={b.name}
                        className="flex items-center gap-2.5 rounded-xl border border-[#C7D7EE] bg-white px-3 py-2 shadow-xs"
                      >
                        <img
                          src={b.icon}
                          alt={b.name}
                          className="h-7 w-7 shrink-0 object-contain"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-xs font-extrabold text-[#0A1628]">
                            {b.name}
                          </p>
                          <p className="truncate text-[10px] text-ink-soft">
                            {b.description}
                          </p>
                        </div>
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase text-[#4338CA]">
                          {b.category}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#C4D5EE] pl-5 pt-2.5 font-mono text-[9.5px]">
                <a
                  href={cc.href}
                  target="_blank"
                  rel="noreferrer"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  className="font-bold uppercase tracking-wider text-[#1D4ED8] hover:underline"
                >
                  Open CodeChef ↗
                </a>
                <span className="text-[#334155]">@{cc.handle}</span>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              PAGE 4 (RIGHT SPREAD 2): CODEFORCES + GFG
             ══════════════════════════════════════════════════ */}
          <div className="relative h-full w-full overflow-hidden border border-[#B6CAE8] bg-gradient-to-bl from-[#EAF2FE] via-[#E4EEFD] to-[#DAE7FA] text-[#0A1628] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.65)]">
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-10"
              style={{
                background:
                  "linear-gradient(270deg, transparent 0%, rgba(10,22,40,0.14) 100%)",
              }}
            />

            <CornerCurl side="right" />

            <div className="relative flex h-full flex-col justify-between p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#0284C7] pb-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#0369A1]">Platform 03 · Codeforces</span>
                  <span className="text-[#334155]">4</span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <span className="rounded-full border border-sky-200 bg-white px-2.5 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-wider text-[#0369A1] shadow-xs">
                      {cfRank} · Cyan
                    </span>
                    <p className="font-display mt-2 text-5xl font-black leading-none tracking-tight text-[#0A1628]">
                      {cfRating}
                    </p>
                    <p className="mt-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#334155]">
                      Max Contest Rating
                    </p>
                  </div>

                  <div className="flex flex-col items-center rounded-2xl border border-sky-200 bg-white px-3.5 py-2.5 shadow-sm">
                    <span className="font-display text-xl font-black text-[#0284C7]">CF</span>
                    <span className="font-mono text-[9px] font-bold uppercase text-[#0369A1]">
                      {cfGain >= 0 ? `+${cfGain}` : cfGain} ELO
                    </span>
                  </div>
                </div>

                {/* Tier Progress */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between font-mono text-[9.5px] font-bold">
                    <span className="text-[#334155]">Next: {cfTier.nextLabel}</span>
                    <span className="text-[#0369A1]">
                      {cfRating} / {cfTier.nextTarget}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-[#0284C7]"
                      style={{ width: `${cfTierPct}%` }}
                    />
                  </div>
                </div>

                {/* Solved & Rounds */}
                <div className="mt-4 grid grid-cols-2 rounded-xl border border-[#C7D7EE] bg-white px-3 py-2.5 text-center shadow-xs">
                  <div>
                    <p className="font-display text-lg font-black text-[#0A1628]">{cfSolved}</p>
                    <p className="font-mono text-[8.5px] uppercase text-ink-soft">Problems Solved</p>
                  </div>
                  <div className="border-l border-[#E5EEF9]">
                    <p className="font-display text-lg font-black text-[#0A1628]">{cfContests}</p>
                    <p className="font-mono text-[8.5px] uppercase text-ink-soft">Rated Rounds</p>
                  </div>
                </div>

                {/* Codeforces Milestones & GeeksforGeeks Companion */}
                <div className="mt-4">
                  <p className="mb-2 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#334155]">
                    Accolades &amp; Practice
                  </p>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between rounded-xl border border-[#C7D7EE] bg-white px-3 py-2 shadow-xs">
                      <div>
                        <p className="font-display text-xs font-extrabold capitalize text-[#0A1628]">
                          Codeforces {String(cfRank)}
                        </p>
                        <p className="text-[10px] text-ink-soft">
                          {cfGain >= 0 ? `+${cfGain}` : cfGain} ELO across {cfContests} rated rounds
                        </p>
                      </div>
                      <span className="rounded-full bg-sky-50 px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase text-[#0369A1]">
                        Cyan
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[#C7D7EE] bg-white px-3 py-2 shadow-xs">
                      <div>
                        <p className="font-display text-xs font-extrabold text-[#0A1628]">
                          GeeksforGeeks
                        </p>
                        <p className="text-[10px] text-ink-soft">
                          Practice problem archive
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700">
                        {gfgSolved} solved
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#C4D5EE] pr-5 pt-2.5 font-mono text-[9.5px]">
                <a
                  href={cf.href}
                  target="_blank"
                  rel="noreferrer"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  className="font-bold uppercase tracking-wider text-[#1D4ED8] hover:underline"
                >
                  Open Codeforces ↗
                </a>
                <span className="text-[#334155]">@{cf.handle}</span>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              PAGE 5: SINGLE BACK COVER
             ══════════════════════════════════════════════════ */}
          <div className="relative h-full w-full overflow-hidden bg-[#0A1628] text-white">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(85% 75% at 50% 20%, rgba(37,99,235,0.28) 0%, transparent 70%)",
              }}
            />

            <CornerCurl side="left" dark />

            <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-white/15 pb-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/60">
                <span>Verdict</span>
                <span>End of Issue № 04</span>
              </div>

              <div className="my-auto text-center">
                <h4 className="font-editorial text-3xl font-black text-white">
                  Always Shipping,
                  <br />
                  Daily Problem Solving.
                </h4>

                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {[
                    { name: "LeetCode", href: lc.href },
                    { name: "CodeChef", href: cc.href },
                    { name: "Codeforces", href: cf.href },
                  ].map((link) => (
                    <a
                      key={link.name}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      className="rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-1.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#0A1628]"
                    >
                      {link.name} ↗
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/15 pl-5 pt-3">
                <MagazineBarcode />
                <button
                  type="button"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeBook();
                  }}
                  className="rounded-full bg-white px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A1628] transition hover:bg-[#7DD3FC]"
                >
                  Close Cover ↺
                </button>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              PAGE 6 (DESK SPACER): HIDES PG 04 BLEED ON TURN TO SINGLE BACK COVER
             ══════════════════════════════════════════════════ */}
          <div
            className={`pointer-events-none h-full w-full ${
              currentPage >= 5 ? "opacity-0" : "bg-cream opacity-100"
            }`}
            style={
              currentPage < 5
                ? {
                    backgroundImage: "radial-gradient(#CBD8EC 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }
                : undefined
            }
          />
        </div>
      </div>
    </section>
  );
}
