"use client";

import Image from "next/image";
import { Highlight } from "./Highlight";
import BasketballGame from "./BasketballGame";

export default function About() {
  return (
    <section
      id="about"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden border-b border-line bg-gradient-to-b from-[#E6F0FF] via-[#DFECFF] to-[#D6E7FF] px-5 pt-20 pb-8 text-ink sm:px-10 sm:pt-22 sm:pb-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 90% 0%, rgba(37, 99, 235, 0.16) 0%, transparent 60%), radial-gradient(50% 40% at 0% 100%, rgba(14, 165, 233, 0.14) 0%, transparent 60%)",
        }}
      />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-7 sm:gap-9">
        {/* ── Top Row: Polished Bio Left + Larger Photo Right ── */}
        <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-[1.25fr_auto] md:gap-12">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-ink-soft">
              ( About )
            </span>
            <h2 className="font-display mt-1 text-3xl font-extrabold uppercase tracking-tight text-ink sm:text-4xl">
              Hey, I&rsquo;m Shikhar.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
              A developer who takes{" "}
              <Highlight color="#2563EB">AI systems</Highlight> and{" "}
              <Highlight color="#0EA5E9">ML pipelines</Highlight> from tricky
              ideas to actual applications.
            </p>

            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
              Outside of building systems, I enjoy{" "}
              <Highlight color="#3B82F6">competitive programming</Highlight>{" "}
              &mdash; racing the clock and competing in contests just for the
              craft of solving.
            </p>

            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
              Away from the screen, you&rsquo;ll catch me on a{" "}
              <Highlight color="#0284C7">basketball court</Highlight> or
              producing some <Highlight color="#2563EB">music</Highlight>.
            </p>
          </div>

          {/* ── Portrait Card ── */}
          <div className="flex justify-center md:justify-end">
            <div className="relative aspect-[4/5] w-[196px] -rotate-2 rounded-2xl border border-white/85 bg-white/90 p-3 shadow-[0_24px_56px_rgba(15,23,42,0.13)] transition-transform duration-300 hover:rotate-0 sm:w-[236px]">
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-ink">
                <Image
                  src="/shikhar.jpg"
                  alt="Shikhar Srivastava"
                  fill
                  sizes="(max-width: 640px) 196px, 236px"
                  className="object-cover object-[50%_18%]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(19,32,28,0.45) 0%, transparent 32%)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Row: Compact Centered Interactive Slingshot Basketball Game ── */}
        <div className="mx-auto w-full max-w-[780px]">
          <BasketballGame />
        </div>
      </div>
    </section>
  );
}
