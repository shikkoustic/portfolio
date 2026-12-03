"use client";

import { motion } from "framer-motion";

const BLOBS = [
  { color: "rgba(37, 99, 235, 0.28)", size: 780, x: "-4%", y: "-22%", dur: 22 },
  { color: "rgba(2, 132, 199, 0.26)", size: 680, x: "58%", y: "-16%", dur: 26 },
  { color: "rgba(56, 189, 248, 0.24)", size: 640, x: "30%", y: "42%", dur: 20 },
  { color: "rgba(29, 78, 216, 0.24)", size: 600, x: "72%", y: "48%", dur: 24 },
];

export default function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {BLOBS.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full will-change-transform"
          style={{
            left: b.x,
            top: b.y,
            width: b.size,
            height: b.size,
            background: `radial-gradient(closest-side, ${b.color} 0%, transparent 72%)`,
          }}
          animate={{
            x: [0, 36, -24, 0],
            y: [0, -24, 18, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: b.dur,
            ease: "easeInOut",
          }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-[#CFE2FF]/35" />
    </div>
  );
}
