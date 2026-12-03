"use client";

import { useEffect, useRef, useState } from "react";
import { getOffset, seek, subscribePlayback, togglePlay } from "@/lib/audio";

// One full platter turn = this many seconds of track. Drives both the idle
// spin (while playing) and the scrub ratio (while dragging), so spinning
// the record by hand moves the audio by exactly the amount it would have
// played during that turn — a real turntable's feel, not a fake one.
const SECONDS_PER_ROTATION = 2.4;

const PLATTER_CX = 76;
const PLATTER_CY = 70;
const PLATTER_R = 50;
const ARM_PIVOT = { x: 158, y: 26 };
const ARM_REST_DEG = -16;
const ARM_PLAY_DEG = 30;

function angleAt(clientX: number, clientY: number, rect: DOMRect) {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI);
}

// Shortest signed delta between two angles, so a fast drag crossing the
// -180/180 seam doesn't register as a near-full spin the other way.
function angleDelta(from: number, to: number) {
  const d = to - from;
  return ((d + 180) % 360 + 360) % 360 - 180;
}

export default function MixerPanel() {
  const discRef = useRef<SVGGElement | null>(null);
  const rafId = useRef(0);
  const [playing, setPlaying] = useState(false);

  const dragging = useRef(false);
  const dragRect = useRef<DOMRect | null>(null);
  const lastAngle = useRef(0);

  useEffect(() => {
    const unsub = subscribePlayback(setPlaying);
    function loop() {
      const deg = ((getOffset() / SECONDS_PER_ROTATION) * 360) % 360;
      if (discRef.current) {
        discRef.current.setAttribute(
          "transform",
          `rotate(${deg} ${PLATTER_CX} ${PLATTER_CY})`,
        );
      }
      rafId.current = requestAnimationFrame(loop);
    }
    rafId.current = requestAnimationFrame(loop);
    return () => {
      unsub();
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  const handleToggle = async () => {
    await togglePlay();
  };

  const handlePointerDown = (e: React.PointerEvent<SVGCircleElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRect.current = e.currentTarget.getBoundingClientRect();
    lastAngle.current = angleAt(e.clientX, e.clientY, dragRect.current);
    dragging.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent<SVGCircleElement>) => {
    if (!dragging.current || !dragRect.current) return;
    const angle = angleAt(e.clientX, e.clientY, dragRect.current);
    const delta = angleDelta(lastAngle.current, angle);
    lastAngle.current = angle;
    seek(getOffset() + (delta / 360) * SECONDS_PER_ROTATION);
  };

  const endDrag = () => {
    dragging.current = false;
    dragRect.current = null;
  };

  return (
    <div className="h-[151px] w-[205px] shrink-0 sm:h-[192px] sm:w-[260px]">
      <svg viewBox="0 0 190 140" className="h-full w-full drop-shadow-md">
        {/* plinth */}
        <rect x="1.5" y="1.5" width="187" height="137" rx="16" fill="#1E1A16" />
        <rect
          x="1.5"
          y="1.5"
          width="187"
          height="137"
          rx="16"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
        />
        <path
          d="M14 3.5h162"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {[[12, 12], [178, 12], [12, 128], [178, 128]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="rgba(255,255,255,0.1)" />
        ))}

        {/* platter */}
        <g ref={discRef}>
          <circle cx={PLATTER_CX} cy={PLATTER_CY} r={PLATTER_R} fill="#141110" />
          {[44, 37, 30, 24].map((r) => (
            <circle
              key={r}
              cx={PLATTER_CX}
              cy={PLATTER_CY}
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />
          ))}
          <path
            d={`M${PLATTER_CX - 30} ${PLATTER_CY - 36}a42 42 0 0 1 56 -6`}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          {/* pressing marks — without these the grooves are perfect
              concentric circles and spinning them is visually a no-op */}
          {[18, 95, 172, 251].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={PLATTER_CX + 19 * Math.cos(rad)}
                y1={PLATTER_CY + 19 * Math.sin(rad)}
                x2={PLATTER_CX + 47 * Math.cos(rad)}
                y2={PLATTER_CY + 47 * Math.sin(rad)}
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1"
              />
            );
          })}
          <circle cx={PLATTER_CX} cy={PLATTER_CY} r="17" fill="#C17A2E" />
          <circle cx={PLATTER_CX} cy={PLATTER_CY} r="17" fill="none" stroke="#141110" strokeWidth="1.5" />
          <path
            d={`M${PLATTER_CX} ${PLATTER_CY}l0 -13`}
            stroke="#A2631F"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={PLATTER_CX} cy={PLATTER_CY} r="2.4" fill="#141110" />
        </g>

        {/* scrub hit-area (static, doesn't rotate) */}
        <circle
          cx={PLATTER_CX}
          cy={PLATTER_CY}
          r={PLATTER_R}
          fill="transparent"
          className="cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />

        {/* tonearm */}
        <g
          style={{
            transform: `rotate(${playing ? ARM_PLAY_DEG : ARM_REST_DEG}deg)`,
            transformOrigin: `${ARM_PIVOT.x}px ${ARM_PIVOT.y}px`,
            transition: "transform 0.6s cubic-bezier(0.3,0.8,0.3,1)",
          }}
        >
          <ellipse cx={ARM_PIVOT.x + 10} cy={ARM_PIVOT.y + 4} rx="5" ry="4" fill="#2A251F" />
          <rect x={ARM_PIVOT.x - 3} y={ARM_PIVOT.y} width="6" height="68" rx="3" fill="#D7D1C6" />
          <rect x={ARM_PIVOT.x - 8} y={ARM_PIVOT.y + 62} width="16" height="10" rx="3" fill="#2A251F" />
          <circle cx={ARM_PIVOT.x} cy={ARM_PIVOT.y} r="7" fill="#3A332A" />
          <circle cx={ARM_PIVOT.x} cy={ARM_PIVOT.y} r="2.4" fill="#948A79" />
        </g>

        {/* play / pause control */}
        <g
          role="button"
          tabIndex={0}
          aria-label={playing ? "Pause" : "Play"}
          onClick={handleToggle}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") handleToggle();
          }}
          className="cursor-pointer outline-none"
        >
          <circle cx="26" cy="112" r="11" fill="#0D0B09" />
          <circle cx="26" cy="112" r="11" fill="none" stroke="rgba(255,255,255,0.12)" />
          {playing ? (
            <g fill="#C17A2E">
              <rect x="22" y="107" width="2.6" height="10" rx="1" />
              <rect x="27.4" y="107" width="2.6" height="10" rx="1" />
            </g>
          ) : (
            <path d="M23 107.3v9.4a.8.8 0 0 0 1.22.68l7.5-4.7a.8.8 0 0 0 0-1.36l-7.5-4.7A.8.8 0 0 0 23 107.3Z" fill="#C17A2E" />
          )}
        </g>
      </svg>
    </div>
  );
}
