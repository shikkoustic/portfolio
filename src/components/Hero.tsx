"use client";

import { motion } from "framer-motion";
import Aurora from "./Aurora";
import HeroScatter from "./HeroScatter";
import MixerPanel from "./MixerPanel";

export default function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-gradient-to-br from-[#E4EEFF] via-[#DCEAFF] to-[#CFE1FF] px-5 pb-20 pt-24 text-ink sm:px-10 sm:pt-20"
    >
      <Aurora />
      <HeroScatter />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-4">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="font-display text-[14vw] font-black uppercase leading-[0.88] tracking-tight sm:text-7xl lg:text-8xl"
            >
              Pick the
              <br />
              problem.
              <br />
              <span className="inline-flex items-center gap-3">
                Ship it.
                <span className="font-display text-2xl font-extrabold text-ink-soft sm:text-4xl">
                  ✺
                </span>
              </span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-4 flex items-center gap-1.5"
            >
              <span className="h-1 w-10 rounded-full bg-ink" />
              <span className="h-px w-28 max-w-[30vw] bg-ink/20" />
            </motion.div>
          </div>

          <div className="flex justify-center lg:justify-end lg:self-start lg:-translate-x-16 lg:-translate-y-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative mt-10 w-fit sm:mt-12"
            >
              <MixerPanel />

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }}
                className="pointer-events-none absolute -top-8 left-7 z-10 sm:-top-9 sm:left-9"
              >
                <motion.div
                  animate={{ rotate: [-6, -9, -6] }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 1.5,
                  }}
                  className="flex flex-col items-start"
                >
                  <span className="font-hand pl-1 text-lg leading-none text-[#2563EB] sm:text-xl">
                    play my music
                  </span>
                  <svg
                    width="56"
                    height="46"
                    viewBox="0 0 56 46"
                    fill="none"
                    className="mt-0.5"
                  >
                    <motion.path
                      d="M6 4C12 18 26 32 42 37"
                      stroke="#2563EB"
                      strokeWidth="2"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.8, delay: 1.1, ease: "easeInOut" }}
                    />
                    <motion.path
                      d="M42 37L32 34M42 37L38 27"
                      stroke="#2563EB"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: 1.9 }}
                    />
                  </svg>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      <motion.div
        aria-hidden
        className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 text-ink-soft"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.25em]">
          Scroll
        </span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M3 6L8 11L13 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </section>
  );
}
