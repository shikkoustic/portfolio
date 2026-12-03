"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { experience } from "@/data/experience";

const COUNTERFOIL_W = 160;

function Barcode({ seed }: { seed: number }) {
  const bars = Array.from({ length: 22 }, (_, i) => 1 + ((seed * 7 + i * 13) % 3));
  return (
    <div className="flex h-5 items-stretch gap-[2px] opacity-85">
      {bars.map((w, i) => (
        <span key={i} style={{ width: w }} className="bg-[#0A1628]" />
      ))}
    </div>
  );
}

function PlaneIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" />
    </svg>
  );
}

export default function Experience() {
  return (
    <section
      id="experience"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden border-b border-line bg-gradient-to-b from-[#E6F0FF] via-[#DFECFF] to-[#DCEBFF] px-5 pt-20 pb-6 text-ink sm:px-10 sm:pt-22 sm:pb-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 85% 0%, rgba(37, 99, 235, 0.14) 0%, transparent 60%), radial-gradient(55% 45% at 10% 100%, rgba(14, 165, 233, 0.12) 0%, transparent 60%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-3xl">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-ink-soft">
            ( Experience )
          </span>
          <h2 className="font-display mt-0.5 text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl">
            Outside the IDE
          </h2>
        </div>

        <div className="mt-4 flex flex-col gap-3.5 sm:mt-5 sm:gap-4">
          {experience.map((e, i) => {
            const inFlight = e.left === "Present";
            const seatCode = `0${i + 1}A`;
            const gateCode = `B${i + 2}`;

            return (
              <motion.div
                key={e.role}
                initial={{ opacity: 0, y: 40, rotate: i % 2 === 0 ? -0.8 : 0.8 }}
                whileInView={{ opacity: 1, y: 0, rotate: i % 2 === 0 ? -0.8 : 0.8 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: i * 0.1, ease: "easeOut" }}
                whileHover={{ rotate: 0, y: -3 }}
                className="relative mx-auto w-full max-w-[710px]"
              >
                <div className="flex flex-col overflow-hidden rounded-2xl border border-[#CBD8EC] bg-white text-ink shadow-[0_16px_38px_-14px_rgba(10,22,40,0.2)] sm:flex-row">
                  {/* Left Main Boarding Pass */}
                  <div className="flex flex-1 flex-col">
                    {/* Airline Blue + Crimson Livery Header */}
                    <div className="flex items-center justify-between border-b-[2.5px] border-[#C81E2B] bg-[#0F3478] px-4 py-1.5 text-white">
                      <div className="flex items-center gap-2">
                        <PlaneIcon className="h-3 w-3 rotate-90 text-white" />
                        <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em]">
                          Boarding Pass
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10.5px] font-bold tracking-wider text-blue-100">
                          {e.code}
                        </span>
                        {inFlight && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#C81E2B] px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wider text-white">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                            In flight
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Ticket White Paper Body */}
                    <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5 sm:px-5 sm:py-3.5">
                      {/* Role & Organization + Compact Route Leg */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCE5F2] bg-[#F4F8FF] p-1.5">
                            <Image
                              src={e.logo}
                              alt={e.org}
                              width={24}
                              height={24}
                              className="h-full w-full object-contain"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="font-display truncate text-sm font-black tracking-tight text-ink sm:text-base">
                              {e.role}
                            </p>
                            <p className="truncate text-[11px] font-bold uppercase tracking-wider text-[#C81E2B]">
                              {e.org}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 rounded-lg border border-[#E2EAF6] bg-[#F6F9FF] px-3 py-1.5">
                          <span className="font-display text-[11px] font-extrabold text-[#0F3478]">
                            {e.joined.toUpperCase()}
                          </span>
                          <PlaneIcon className="h-3 w-3 rotate-90 text-[#C81E2B]" />
                          <span
                            className={`font-display text-[11px] font-extrabold ${
                              inFlight ? "text-[#C81E2B]" : "text-[#0F3478]"
                            }`}
                          >
                            {inFlight ? "IN FLIGHT" : e.left.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* Highlights */}
                      <ul className="flex flex-col gap-0.5 text-[11px] leading-snug text-[#334155] sm:text-xs">
                        {e.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#0F3478]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Ticket Footer Manifest Line */}
                      <div className="flex items-center justify-between border-t border-[#E6EEF9] pt-1.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                        <span>Passenger: Srivastava/S</span>
                        <span>
                          Gate {gateCode} · Seat {seatCode}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Perforation Seam */}
                  <div className="relative mx-3 border-t-2 border-dashed border-[#B6C6DF] sm:mx-0 sm:border-t-0 sm:border-l-2" />

                  {/* Right Tear-Off Counterfoil Stub */}
                  <div className="flex shrink-0 flex-col bg-[#F7FAFF] sm:w-[160px]">
                    {/* Matching Airline Stub Header */}
                    <div className="hidden items-center justify-between border-b-[2.5px] border-[#C81E2B] bg-[#0F3478] px-3.5 py-1.5 text-white sm:flex">
                      <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-blue-100">
                        Stub
                      </span>
                      <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase text-white">
                        {seatCode}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-row items-center justify-between gap-3 p-3.5 sm:flex-col sm:items-stretch sm:justify-between sm:gap-2">
                      <div className="flex gap-4 sm:grid sm:grid-cols-2 sm:gap-x-2 sm:gap-y-1.5">
                        <div className="sm:col-span-2">
                          <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.15em] text-[#64748B]">
                            Flight
                          </p>
                          <p className="font-display text-xs font-black text-[#0F3478]">
                            {e.code}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
                            From
                          </p>
                          <p className="font-display text-[11px] font-bold text-ink">
                            {e.joined}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
                            {inFlight ? "Status" : "To"}
                          </p>
                          <p
                            className={`font-display text-[11px] font-bold ${
                              inFlight ? "text-[#C81E2B]" : "text-ink"
                            }`}
                          >
                            {inFlight ? "Present" : e.left}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <Barcode seed={i + 1} />
                        <span className="hidden font-mono text-[7.5px] uppercase tracking-[0.18em] text-[#64748B] sm:block">
                          {e.code.replace(" ", "")}-2026
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Die-cut notches on the perforation seam */}
                <span
                  aria-hidden
                  className="absolute top-0 hidden h-3 w-3 -translate-y-1/2 rounded-full border-b border-[#CBD8EC] bg-[#E1EDFF] sm:block"
                  style={{ left: `calc(100% - ${COUNTERFOIL_W}px - 6px)` }}
                />
                <span
                  aria-hidden
                  className="absolute bottom-0 hidden h-3 w-3 translate-y-1/2 rounded-full border-t border-[#CBD8EC] bg-[#E1EDFF] sm:block"
                  style={{ left: `calc(100% - ${COUNTERFOIL_W}px - 6px)` }}
                />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
