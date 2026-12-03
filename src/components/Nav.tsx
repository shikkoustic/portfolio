"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  getFftLevels,
  getOffset,
  subscribePlayback,
  togglePlay,
} from "@/lib/audio";

const NAV_SECTIONS = [
  { id: "top", label: "Home" },
  { id: "work", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "cp", label: "CP Archive" },
  { id: "about", label: "About" },
] as const;

const PAUSE_HIDE_MS = 30_000;

// Slow, viscous liquid spring (~700ms settle, zero snap, interruptible mid-flight)
const LUCID_SPRING = {
  type: "spring" as const,
  stiffness: 118,
  damping: 22,
  mass: 1.05,
};

// 6 balanced frequency bands in portfolio theme palette (Deep Ink -> Cobalt -> Sky Blue)
const MUSIC_BARS: ReadonlyArray<readonly [number, number, number, number, string]> = [
  [0, 1, -66, -15, "#0A1628"], // Sub-bass punch
  [2, 3, -69, -18, "#1D4ED8"], // Kick / bass
  [4, 6, -72, -21, "#2563EB"], // Low-mid warmth
  [7, 10, -75, -24, "#0284C7"], // Mid / snare
  [11, 17, -79, -28, "#0EA5E9"], // Upper-mid
  [18, 28, -84, -33, "#38BDF8"], // Treble / hi-hats
];

function sampleBandNorm(
  fft: Float32Array,
  start: number,
  end: number,
  floor: number,
  ceil: number
): number {
  let sum = 0;
  let count = 0;
  const maxIdx = fft.length - 1;
  for (let i = start; i <= end && i <= maxIdx; i++) {
    const v = fft[i];
    if (Number.isFinite(v)) {
      sum += v;
      count += 1;
    }
  }
  if (count === 0) return 0;
  const avgDb = sum / count;
  return Math.max(0, Math.min(1, (avgDb - floor) / Math.max(1, ceil - floor)));
}

function MiniVinyl({
  vinylRef,
  playing,
}: {
  vinylRef: React.RefObject<SVGSVGElement | null>;
  playing: boolean;
}) {
  return (
    <svg
      ref={vinylRef}
      width={20}
      height={20}
      viewBox="0 0 28 28"
      className="shrink-0 will-change-transform"
      aria-hidden
    >
      <circle cx="14" cy="14" r="13.5" fill="#0A1628" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <circle cx="14" cy="14" r="10.2" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" />
      <circle cx="14" cy="14" r="7.4" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8" />
      <line
        x1="14"
        y1="2.5"
        x2="14"
        y2="8.5"
        stroke={playing ? "#60A5FA" : "rgba(255,255,255,0.28)"}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="4.8" fill="#2563EB" />
      <circle cx="14" cy="14" r="1.5" fill="#F8FAFD" />
    </svg>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [playing, setPlaying] = useState(false);
  const [musicVisible, setMusicVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("top");
  const [drawerDims, setDrawerDims] = useState({ w: 412, h: 46 });
  const [musicDims, setMusicDims] = useState({ w: 84, h: 28 });

  const islandRef = useRef<HTMLDivElement>(null);
  const drawerContentRef = useRef<HTMLDivElement>(null);
  const musicContentRef = useRef<HTMLButtonElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const vinylRef = useRef<SVGSVGElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideMusicTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasPlayedOnceRef = useRef(false);

  const smoothedBands = useRef<Float32Array>(new Float32Array(MUSIC_BARS.length));
  const smoothedBass = useRef(0);

  // Measure intrinsic inner sizes cleanly (and keep updated via ResizeObserver after HMR/font load)
  useLayoutEffect(() => {
    const measure = () => {
      if (drawerContentRef.current) {
        setDrawerDims({
          w: Math.min(drawerContentRef.current.scrollWidth, window.innerWidth - 36),
          h: drawerContentRef.current.scrollHeight,
        });
      }
      if (musicContentRef.current) {
        setMusicDims({
          w: musicContentRef.current.scrollWidth,
          h: musicContentRef.current.scrollHeight,
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (drawerContentRef.current) ro.observe(drawerContentRef.current);
    if (musicContentRef.current) ro.observe(musicContentRef.current);
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Measure intrinsic inner sizes cleanly (and keep updated via ResizeObserver after HMR/font load)
  useLayoutEffect(() => {
    const measure = () => {
      if (drawerContentRef.current) {
        setDrawerDims({
          w: Math.min(drawerContentRef.current.scrollWidth, window.innerWidth - 36),
          h: drawerContentRef.current.scrollHeight,
        });
      }
      if (musicContentRef.current) {
        setMusicDims({
          w: musicContentRef.current.scrollWidth,
          h: musicContentRef.current.scrollHeight,
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (drawerContentRef.current) ro.observe(drawerContentRef.current);
    if (musicContentRef.current) ro.observe(musicContentRef.current);
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Sync playback state and manage the 30s post-pause visibility window
  useEffect(() => {
    return subscribePlayback((isNowPlaying) => {
      setPlaying(isNowPlaying);
      if (hideMusicTimerRef.current) {
        clearTimeout(hideMusicTimerRef.current);
        hideMusicTimerRef.current = null;
      }
      if (isNowPlaying) {
        hasPlayedOnceRef.current = true;
        setMusicVisible(true);
      } else if (hasPlayedOnceRef.current) {
        hideMusicTimerRef.current = setTimeout(() => {
          setMusicVisible(false);
        }, PAUSE_HIDE_MS);
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      if (hideMusicTimerRef.current) clearTimeout(hideMusicTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const elements = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    ) as HTMLElement[];
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-38% 0px -48% 0px", threshold: 0.01 }
    );
    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    const onOutside = (e: PointerEvent) => {
      if (islandRef.current && !islandRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [expanded]);

  // 60fps FFT spectrum bars + subtle bass-reactive island float + rotating vinyl disc
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;

    const settleVisuals = () => {
      smoothedBands.current.fill(0);
      smoothedBass.current = 0;
      if (islandRef.current) islandRef.current.style.transform = "";
      for (let i = 0; i < MUSIC_BARS.length; i++) {
        const el = barRefs.current[i];
        if (el) el.style.transform = "scaleY(0.24)";
      }
    };

    if (!playing || reduced) {
      settleVisuals();
      return;
    }

    const tick = () => {
      const fft = getFftLevels();
      const bands = smoothedBands.current;

      if (fft && fft.length > 0) {
        for (let i = 0; i < MUSIC_BARS.length; i++) {
          const [start, end, floor, ceil] = MUSIC_BARS[i];
          const raw = sampleBandNorm(fft, start, end, floor, ceil);
          const alpha = raw > bands[i] ? 0.54 : 0.18;
          bands[i] += (raw - bands[i]) * alpha;
        }
      } else {
        const t = performance.now() * 0.006;
        for (let i = 0; i < MUSIC_BARS.length; i++) {
          bands[i] = 0.28 + 0.22 * Math.abs(Math.sin(t + i * 0.7));
        }
      }

      const bassEnergy = bands[0] * 0.6 + bands[1] * 0.4;
      smoothedBass.current +=
        (bassEnergy - smoothedBass.current) *
        (bassEnergy > smoothedBass.current ? 0.48 : 0.16);
      const liftY = smoothedBass.current * -3.2;

      if (islandRef.current) {
        islandRef.current.style.transform = expanded
          ? `translate3d(0, ${(liftY * 0.45).toFixed(2)}px, 0)`
          : `translate3d(0, ${liftY.toFixed(2)}px, 0)`;
      }

      for (let i = 0; i < MUSIC_BARS.length; i++) {
        const el = barRefs.current[i];
        if (el) {
          const lvl = 0.22 + bands[i] * 0.85;
          el.style.transform = `scaleY(${lvl.toFixed(3)})`;
        }
      }

      if (vinylRef.current) {
        const deg = ((getOffset() / 2.4) * 360) % 360;
        vinylRef.current.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, expanded]);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearCloseTimer();
    setExpanded(true);
  };

  const handleMouseLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setExpanded(false), 220);
  };

  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <div
        ref={islandRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="pointer-events-auto relative flex max-w-[calc(100vw-2rem)] flex-col items-center overflow-hidden rounded-[26px] border border-white/60 bg-white/35 shadow-[0_8px_32px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-2xl backdrop-saturate-150 will-change-transform"
      >
        {/* Glossy top-sheen highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[26px] bg-gradient-to-b from-white/50 to-transparent"
        />

        {/* ── Centered Top Row (static X-position while island flows open below) ── */}
        <nav className="relative z-10 flex items-center justify-center py-2 pl-4 pr-2">
          <a
            href={hrefFor("top")}
            onClick={(e) => {
              if (window.matchMedia("(hover: none)").matches) {
                e.preventDefault();
                setExpanded((v) => !v);
                return;
              }
              setExpanded(false);
            }}
            className="whitespace-nowrap font-display text-sm font-extrabold tracking-tight text-ink transition hover:text-[#1D4ED8]"
          >
            Shikhar Srivastava
          </a>

          {/* Live Music Bar + Rotating Disc (glides smoothly open on play, stays 30s on pause) */}
          <motion.div
            aria-hidden={!musicVisible}
            initial={false}
            animate={{
              width: musicVisible ? musicDims.w : 0,
              opacity: musicVisible ? 1 : 0,
              marginLeft: musicVisible ? 14 : 0,
            }}
            transition={LUCID_SPRING}
            className="flex shrink-0 items-center overflow-hidden"
            style={{ pointerEvents: musicVisible ? "auto" : "none" }}
          >
            <button
              ref={musicContentRef}
              type="button"
              tabIndex={musicVisible ? 0 : -1}
              onClick={() => void togglePlay()}
              aria-label={playing ? "Pause music" : "Resume music"}
              title={playing ? "Pause music" : "Resume music"}
              className="flex h-7 shrink-0 items-center gap-2 rounded-full border border-white/75 bg-white/45 px-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition hover:bg-white/75 active:scale-95"
            >
              <span className="flex h-4 items-end gap-[2.5px]">
                {MUSIC_BARS.map((band, i) => (
                  <span
                    key={i}
                    ref={(el) => {
                      barRefs.current[i] = el;
                    }}
                    className="block h-3.5 w-[2.5px] origin-bottom rounded-full will-change-transform"
                    style={{
                      backgroundColor: band[4],
                      transform: "scaleY(0.24)",
                    }}
                  />
                ))}
              </span>
              <MiniVinyl vinylRef={vinylRef} playing={playing} />
            </button>
          </motion.div>

          <a
            href={hrefFor("contact")}
            onClick={() => setExpanded(false)}
            className="ml-4 whitespace-nowrap rounded-full bg-ink px-5 py-2 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-[#1D4ED8]"
          >
            Contact
          </a>
        </nav>

        {/* ── Lucid Flowy Dynamic Island Section Drawer ── */}
        <motion.div
          aria-hidden={!expanded}
          initial={false}
          animate={{
            width: expanded ? drawerDims.w : 0,
            height: expanded ? drawerDims.h : 0,
            opacity: expanded ? 1 : 0,
          }}
          transition={{
            width: LUCID_SPRING,
            height: LUCID_SPRING,
            opacity: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
          }}
          className="relative z-10 flex items-start justify-center overflow-hidden"
          style={{ pointerEvents: expanded ? "auto" : "none" }}
        >
          <div
            ref={drawerContentRef}
            className="flex h-max w-max shrink-0 items-center justify-center gap-2 border-t border-ink/10 px-6 pt-2.5 pb-3.5"
          >
            {NAV_SECTIONS.map((sec, idx) => {
              const isActive = isHome && activeSection === sec.id;
              return (
                <motion.a
                  key={sec.id}
                  href={hrefFor(sec.id)}
                  tabIndex={expanded ? 0 : -1}
                  onClick={() => setExpanded(false)}
                  initial={false}
                  animate={{
                    opacity: expanded ? 1 : 0,
                    y: expanded ? 0 : -5,
                  }}
                  transition={{
                    duration: 0.45,
                    delay: expanded ? 0.06 + idx * 0.035 : 0,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold tracking-tight transition-colors ${
                    isActive
                      ? "bg-ink text-white"
                      : "bg-white/35 text-ink/80 hover:bg-white/75 hover:text-ink"
                  }`}
                >
                  {sec.label}
                </motion.a>
              );
            })}
          </div>
        </motion.div>
      </div>
    </motion.header>
  );
}
