"use client";

import { motion } from "framer-motion";
import { useState } from "react";

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText("shiragh.4@gmail.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = "mailto:shiragh.4@gmail.com";
    }
  };

  return (
    <section
      id="contact"
      className="relative flex flex-col justify-between overflow-hidden bg-ink px-5 py-12 text-cream sm:px-10 sm:py-14"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 60% at 85% 0%, rgba(37, 99, 235, 0.24) 0%, transparent 65%), radial-gradient(45% 50% at 10% 100%, rgba(14, 165, 233, 0.14) 0%, transparent 65%)",
        }}
      />
      <motion.div
        initial={{ opacity: 0.9, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="relative mx-auto w-full max-w-6xl"
      >
        <span className="text-xs uppercase tracking-[0.2em] text-cream/55">
          ( Got a problem worth building for? — these words move, try it )
        </span>
        <h2 className="font-display mt-3 flex max-w-2xl flex-wrap text-4xl font-black uppercase leading-[0.92] tracking-tight sm:text-5xl lg:text-6xl">
          {["Let's", "build", "something", "real."].map((word) => (
            <motion.span
              key={word}
              drag
              dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
              dragElastic={0.6}
              dragTransition={{ bounceStiffness: 420, bounceDamping: 14 }}
              whileDrag={{ scale: 1.08, color: "#60A5FA", zIndex: 10 }}
              whileHover={{ scale: 1.04 }}
              className="mr-[0.3em] inline-block cursor-grab select-none active:cursor-grabbing"
            >
              {word}
            </motion.span>
          ))}
        </h2>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={copyEmail}
            className="relative w-[232px] rounded-full bg-cream px-6 py-3 text-xs font-bold uppercase tracking-wide text-ink transition hover:-translate-y-0.5"
          >
            {copied ? "Copied to clipboard ✓" : "shiragh.4@gmail.com"}
          </button>
          <a
            href="https://github.com/shikkoustic"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-wide text-cream backdrop-blur-md transition hover:bg-cream hover:text-ink"
          >
            GitHub ↗
          </a>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-wide text-cream backdrop-blur-md transition hover:bg-cream hover:text-ink"
          >
            Resume ↗
          </a>
        </div>
      </motion.div>

      <div className="mx-auto mt-10 flex w-full max-w-6xl items-center gap-2 border-t border-cream/15 pt-5 text-[11px] uppercase tracking-wide text-cream/40">
        <span>© 2026 Shikhar Srivastava</span>
      </div>
    </section>
  );
}
