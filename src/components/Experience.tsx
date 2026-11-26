"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { experience } from "@/data/experience";

const COUNTERFOIL_W = 168;

function Barcode({ seed }: { seed: number }) {
  const bars = Array.from({ length: 22 }, (_, i) => 1 + ((seed * 7 + i * 13) % 4));
  return (
    <div className="flex h-7 items-stretch gap-[2px] opacity-80">
      {bars.map((w, i) => (
        <span key={i} style={{ width: w }} className="bg-cream/70" />
      ))}
    </div>
  );
}

export default function Experience() {
  return (
    <section
      id="experience"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden border-b border-line bg-[#E7EAF4] px-5 py-16 sm:px-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(60% 50% at 85% 0%, #3659E326 0%, transparent 60%), radial-gradient(55% 45% at 10% 100%, #7B5CE01F 0%, transparent 60%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-3xl">
        <span className="text-xs uppercase tracking-[0.2em] text-ink-soft">
          ( Experience )
        </span>
        <h2 className="font-display mt-1 text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl">
          Outside the IDE
        </h2>
        <p className="mt-2 max-w-md text-xs text-ink-soft sm:text-sm">
          Three boarding passes, three stints away from the editor.
        </p>

        <div className="mt-8 flex flex-col gap-7 sm:mt-10 sm:gap-8">
          {experience.map((e, i) => {
            const inFlight = e.left === "Present";
            return (
              <motion.div
                key={e.role}
                initial={{ opacity: 0, y: 20, rotate: i % 2 === 0 ? -1.1 : 1.1 }}
                whileInView={{ opacity: 1, y: 0, rotate: i % 2 === 0 ? -1.1 : 1.1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                whileHover={{ rotate: 0, y: -4 }}
                className="relative mx-auto w-full max-w-xl"
              >
                <div
                  className="flex flex-col overflow-hidden rounded-2xl text-cream shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)] sm:flex-row"
                  style={{ background: e.accent }}
                >
                  {/* main stub */}
                  <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-cream/70">
                        <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M9.5 1.5 7 7l-5.3.6a.6.6 0 0 0-.3 1l3.1 2 -1 4.2a.5.5 0 0 0 .8.5l3.7-2.6 3.7 2.6a.5.5 0 0 0 .8-.5l-1-4.2 3.1-2a.6.6 0 0 0-.3-1L11 7 9.5 1.5Z" />
                        </svg>
                        {e.code}
                      </span>
                      {inFlight && (
                        <span className="flex items-center gap-1.5 rounded-full bg-cream/15 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-cream">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cream" />
                          In flight
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream p-1.5">
                        <Image
                          src={e.logo}
                          alt={e.org}
                          width={24}
                          height={24}
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display truncate text-base font-extrabold sm:text-lg">
                          {e.role}
                        </p>
                        <p className="truncate text-xs font-semibold text-cream/85">
                          {e.org}
                        </p>
                      </div>
                    </div>

                    <ul className="flex flex-col gap-0.5 text-[11px] leading-relaxed text-cream/80 sm:text-xs">
                      {e.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  {/* perforation (desktop: vertical, mobile: horizontal) */}
                  <div className="relative mx-2 border-t border-dashed border-cream/30 sm:mx-0 sm:border-t-0 sm:border-l" />

                  {/* counterfoil */}
                  <div className="flex shrink-0 flex-row items-center justify-between gap-4 p-5 sm:w-[168px] sm:flex-col sm:items-stretch sm:justify-center sm:gap-3 sm:p-5">
                    <div className="flex gap-6 sm:flex-col sm:gap-3">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-cream/60">
                          Departed
                        </p>
                        <p className="font-display text-sm font-bold">{e.joined}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-cream/60">
                          {inFlight ? "Lands" : "Landed"}
                        </p>
                        <p className="font-display text-sm font-bold">
                          {inFlight ? "— — —" : e.left}
                        </p>
                      </div>
                    </div>
                    <Barcode seed={i + 1} />
                  </div>
                </div>

                {/* die-cut notches sitting on the perforation seam */}
                <span
                  aria-hidden
                  className="absolute top-0 hidden h-3 w-3 -translate-y-1/2 rounded-full bg-[#E7EAF4] sm:block"
                  style={{ left: `calc(100% - ${COUNTERFOIL_W}px)` }}
                />
                <span
                  aria-hidden
                  className="absolute bottom-0 hidden h-3 w-3 translate-y-1/2 rounded-full bg-[#E7EAF4] sm:block"
                  style={{ left: `calc(100% - ${COUNTERFOIL_W}px)` }}
                />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
