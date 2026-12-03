"use client";

import { motion } from "framer-motion";

const CREST_HEIGHT = 240;

// Smoothly tiled 2880px wide wave path (two identical 1440px periods) so horizontal
// GPU translation creates a continuous rolling ocean crest at zero CPU cost.
const TILED_WAVE_PATH =
  "M0,115 C180,175 360,55 540,110 C720,165 900,45 1080,105 C1260,160 1350,140 1440,115 " +
  "C1620,175 1800,55 1980,110 C2160,165 2340,45 2520,105 C2700,160 2790,140 2880,115 " +
  "L2880,240 L0,240 Z";

export default function WaveEdge({ fill }: { fill: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none w-full overflow-hidden"
      style={{ height: CREST_HEIGHT }}
    >
      <motion.div
        className="flex h-full w-[200%] will-change-transform"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: 3.4,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        <svg
          viewBox={`0 0 2880 ${CREST_HEIGHT}`}
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path fill={fill} d={TILED_WAVE_PATH} />
        </svg>
      </motion.div>
    </div>
  );
}
