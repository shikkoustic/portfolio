"use client";

import { motion } from "framer-motion";

const ICONS = [
  { id: "keyboard", left: "4%", top: "16%", w: 92, h: 69, rot: -8, delay: 0 },
  { id: "book", left: "88%", top: "18%", w: 72, h: 56, rot: 9, delay: 0.4 },
  { id: "laptop", left: "6%", top: "66%", w: 100, h: 72, rot: 6, delay: 0.8 },
  { id: "basketball", left: "90%", top: "63%", w: 62, h: 62, rot: -11, delay: 1.2 },
];

// Soft contact shadow so each object reads as sitting in the scene rather
// than a flat cutout — shared by every icon, no card or outline around them.
function Shadow({ id }: { id: string }) {
  return (
    <filter id={`drop-${id}`} x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#15130F" floodOpacity="0.18" />
    </filter>
  );
}

function Icon({ id }: { id: string }) {
  switch (id) {
    case "keyboard":
      return (
        <svg viewBox="0 0 64 48" fill="none">
          <defs><Shadow id={id} /></defs>
          <g filter={`url(#drop-${id})`}>
            <rect x="4" y="8" width="56" height="32" rx="6" fill="#0F172A" />
            <rect x="4" y="8" width="56" height="10" rx="6" fill="#1E293B" />
            <rect x="7" y="24" width="50" height="13" rx="3" fill="#09111E" />
            {[0, 1].map((row) =>
              [0, 1, 2, 3, 4, 5, 6].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={10.5 + col * 6.8}
                  y={26.5 + row * 5.5}
                  width="5.2"
                  height="4"
                  rx="1"
                  fill="#60A5FA"
                />
              )),
            )}
            <rect x="14" y="38" width="36" height="4.5" rx="2.2" fill="#2563EB" />
          </g>
        </svg>
      );
    case "book":
      return (
        <svg viewBox="0 0 64 50" fill="none">
          <defs><Shadow id={id} /></defs>
          <g filter={`url(#drop-${id})`}>
            <path d="M32 10c-6-4-17-5-23-2v33c6-3 17-2 23 2Z" fill="#1D4ED8" />
            <path d="M32 10c6-4 17-5 23-2v33c-6-3-17-2-23 2Z" fill="#3B82F6" />
            <path d="M12 13c5-1 12-1 17 1.5M12 21c5-1 12-1 17 1.5M12 29c5-1 12-1 17 1.5" stroke="#0B1220" strokeOpacity="0.2" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M32 10v33" stroke="#0B1220" strokeWidth="1.6" />
            <rect x="29.5" y="10" width="3" height="18" fill="#93C5FD" />
          </g>
        </svg>
      );
    case "laptop":
      return (
        <svg viewBox="0 0 64 46" fill="none">
          <defs><Shadow id={id} /></defs>
          <g filter={`url(#drop-${id})`}>
            <rect x="13" y="2" width="38" height="26" rx="2.5" fill="#15130F" />
            <rect x="16" y="5" width="32" height="20" fill="#2F8FB5" />
            <path d="M16 5h32v6.5H16Z" fill="#59B0D1" />
            <path d="M5 33h54l-5 9H10Z" fill="#1F1B16" />
            <rect x="26" y="26" width="12" height="2.6" rx="1.3" fill="#D9D5C8" />
          </g>
        </svg>
      );
    case "basketball":
      return (
        <svg viewBox="0 0 56 56" fill="none">
          <defs><Shadow id={id} /></defs>
          <g filter={`url(#drop-${id})`}>
            <circle cx="28" cy="28" r="23" fill="#E2762F" />
            <path d="M28 5a23 23 0 0 1 0 46Z" fill="#EF8C44" />
            <g stroke="#15130F" strokeWidth="2" fill="none" strokeLinecap="round">
              <path d="M5 28h46" />
              <path d="M28 5v46" />
              <path d="M12 10c6 7 6 29 0 36" />
              <path d="M44 10c-6 7-6 29 0 36" />
            </g>
          </g>
        </svg>
      );
    default:
      return null;
  }
}

// The four icons sit on one implied route — a loose, hand-drawn-feeling
// wavy line (not a geometric oval) with node dots ties them into one
// constellation instead of four unrelated floating objects. Coordinates are
// in the same 0-100 percentage space as the icons' own left/top, stretched
// to fill the section non-uniformly — which only adds to the wobble.
const ORBIT_PATH =
  "M 4 16 C 25 4, 16 34, 40 24 C 64 14, 54 7, 72 9 C 85 11, 93 13, 88 18 " +
  "C 79 29, 96 39, 85 49 C 74 59, 96 57, 90 63 C 81 71, 64 54, 49 64 " +
  "C 34 74, 46 85, 30 79 C 15 74, 11 69, 6 66 C 1 58, 16 44, 5 34 " +
  "C -4 26, -1 20, 4 16 Z";

const ORBIT_DOTS = [
  { left: "45%", top: "16%" },
  { left: "0%", top: "48%" },
  { left: "39%", top: "80%" },
  { left: "90%", top: "50%" },
];

function Tick({ left, top, rot }: { left: string; top: string; rot: number }) {
  return (
    <span
      className="absolute flex gap-[3px]"
      style={{ left, top, transform: `rotate(${rot}deg)` }}
    >
      <span className="h-3 w-[2px] rounded-full bg-ink/25" />
      <span className="h-2 w-[2px] rounded-full bg-ink/15" />
    </span>
  );
}

export default function HeroScatter() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block">
      {/* orbit path — hand-drawn wavy line, not a geometric ellipse */}
      <motion.svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="absolute inset-0 h-full w-full"
      >
        <path
          d={ORBIT_PATH}
          fill="none"
          stroke="#15130F"
          strokeOpacity="0.15"
          strokeWidth="0.4"
          strokeDasharray="1.4 1.8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>
      {ORBIT_DOTS.map((d, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
          className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/25"
          style={{ left: d.left, top: d.top }}
        />
      ))}

      <Tick left="19%" top="10%" rot={-20} />
      <Tick left="78%" top="12%" rot={18} />
      <Tick left="20%" top="60%" rot={-14} />
      <Tick left="82%" top="57%" rot={22} />

      {ICONS.map((icon) => (
        <motion.div
          key={icon.id}
          className="absolute"
          style={{ left: icon.left, top: icon.top, width: icon.w, height: icon.h }}
          initial={{ opacity: 0, rotate: icon.rot - 6, y: 10 }}
          animate={{ opacity: 1, rotate: icon.rot, y: [0, -10, 0] }}
          transition={{
            opacity: { duration: 0.8, delay: icon.delay },
            rotate: { duration: 0.8, delay: icon.delay },
            y: { duration: 5 + icon.delay, repeat: Infinity, ease: "easeInOut", delay: icon.delay },
          }}
        >
          <Icon id={icon.id} />
        </motion.div>
      ))}
    </div>
  );
}
