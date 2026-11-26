"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Highlight } from "./Highlight";
import BasketballGame from "./BasketballGame";

export default function About() {
  return (
    <section
      id="about"
      className="relative flex flex-col justify-center overflow-hidden border-b border-line bg-[#E7EAF4] px-5 py-20 text-ink sm:px-10 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(55% 45% at 90% 0%, #7B5CE026 0%, transparent 60%), radial-gradient(50% 40% at 0% 100%, #3659E31A 0%, transparent 60%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-[1.05fr_0.55fr_0.85fr]">
        {/* ── Text ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
        >
          <span className="text-xs uppercase tracking-[0.2em] text-ink-soft">
            ( About )
          </span>
          <h2 className="font-display mt-1 text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl">
            Hey, I&rsquo;m Shikhar.
          </h2>
          <p className="mt-3 max-w-sm text-xs leading-relaxed text-ink-soft sm:text-sm">
            A builder at heart — I love{" "}
            <Highlight color="#2F8F62">competitive programming</Highlight> and
            the kind of problems that take a few tries to crack.
          </p>
          <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-ink-soft sm:text-sm">
            Right now that&rsquo;s agentic AI at{" "}
            <Highlight color="#3659E3">Zyflow</Highlight> and running finance
            for <Highlight color="#D98A32">CodeChef Bennett</Highlight> as
            Sub-Head. Off-screen, I&rsquo;m a{" "}
            <Highlight color="#7B5CE0">state-level basketball player</Highlight>.
          </p>
          <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-ink-soft sm:text-sm">
            Got an idea worth building? Share it — I&rsquo;d love to help it
            come to life.
          </p>
        </motion.div>

        {/* ── Photo ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="flex justify-center lg:justify-start"
        >
          <div className="relative aspect-[4/5] w-[210px] sm:w-[240px] -rotate-2 rounded-2xl border border-line bg-cream p-3 shadow-xl backdrop-blur-sm transition-transform duration-300 hover:rotate-0">
            <div className="relative h-full w-full overflow-hidden rounded-xl bg-ink">
              <Image
                src="/shikhar.jpg"
                alt="Shikhar Srivastava"
                fill
                sizes="(max-width: 640px) 210px, 240px"
                className="object-cover"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(19,32,28,0.65) 0%, transparent 35%)",
                }}
              />
            </div>
          </div>
        </motion.div>

        {/* ── Basketball Game ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="flex flex-col items-center"
        >
          <div className="origin-top scale-[0.92] sm:scale-100">
            <BasketballGame />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
