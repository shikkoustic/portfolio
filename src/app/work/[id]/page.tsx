import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CaseStudyToc from "@/components/CaseStudyToc";
import { caseStudies } from "@/data/caseStudies";
import { projects } from "@/data/projects";

function InlineCodeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code
            key={i}
            className="rounded border border-line bg-cream-2/75 px-1.5 py-0.5 font-mono text-[0.86em] text-ink"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        )
      )}
    </>
  );
}

type Props = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return caseStudies.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const study = caseStudies.find((c) => c.id === id);
  const project = projects.find((p) => p.id === id);
  if (!study || !project) return { title: "Project Case Study" };

  return {
    title: `${project.name} — Engineering Case Study | Shikhar Srivastava`,
    description: study.problem.summary.slice(0, 160),
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { id } = await params;
  const studyIndex = caseStudies.findIndex((c) => c.id === id);
  const study = studyIndex >= 0 ? caseStudies[studyIndex] : undefined;
  const project = projects.find((p) => p.id === id);
  if (!study || !project) notFound();

  let windowHost =
    project.id === "criclens" ? "criclens · localhost:8000" : "examen · study + research";
  if (project.href !== "#") {
    try {
      windowHost = new URL(project.href).host;
    } catch {
      windowHost = project.href;
    }
  }

  const navSections = [
    { id: "problem", label: "01 Problem" },
    { id: "architecture", label: "02 Architecture" },
    { id: "decisions", label: "03 Trade-offs" },
    { id: "benchmarks", label: "04 Benchmarks" },
    { id: "debugging", label: "05 Failures & Fixes" },
    { id: "limitations", label: "06 Limitations" },
  ];

  return (
    <main className="min-h-screen bg-cream text-ink">
      {/* Top sticky navigation */}
      <header className="sticky top-0 z-40 border-b border-white/80 bg-white/75 backdrop-blur-xl shadow-[0_1px_20px_rgba(15,23,42,0.03)]">
        <div className="mx-auto flex max-w-5xl items-center px-5 py-3.5 sm:px-10">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-soft transition hover:text-ink"
          >
            <span aria-hidden>←</span>
            <span>Back to projects</span>
          </Link>
        </div>
      </header>

      {/* Hero Monograph Header */}
      <div className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-24 h-72 opacity-[0.09] blur-3xl"
          style={{
            background: `radial-gradient(ellipse 65% 80% at 30% 20%, ${project.accent}, transparent 70%)`,
          }}
        />
        <div
          className="h-1 w-full"
          style={{
            background: `linear-gradient(90deg, ${project.accent} 0%, ${project.accent}40 55%, transparent 100%)`,
          }}
        />

        <div className="relative mx-auto max-w-5xl px-5 pb-12 pt-10 sm:px-10 sm:pt-14">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            <span>{study.kind}</span>
          </div>

          <h1 className="font-display mt-5 max-w-4xl text-3xl font-black leading-[1.05] tracking-tight text-ink sm:text-5xl">
            {study.title}
          </h1>

          <p className="mt-4 max-w-3xl text-sm font-medium text-ink-soft sm:text-base">
            {study.byline}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-cream-2/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-soft"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* 4-Column Architectural Signal Grid */}
          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
            {study.heroMetrics.map((m) => (
              <div key={m.label} className="bg-cream p-5 sm:p-6">
                <div className="font-display text-2xl font-black tracking-tight tabular-nums text-ink sm:text-3xl">
                  {m.value}
                </div>
                <div className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
                  {m.label}
                </div>
                <p className="mt-1 text-xs leading-snug text-ink-soft">{m.detail}</p>
              </div>
            ))}
          </div>

          {/* Browser-Framed Product Homepage Preview */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-[#0C0E12] shadow-sm">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#141822] px-4 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <span className="rounded-full border border-white/10 bg-[#0D1017] px-3 py-0.5 font-mono text-[11px] text-cream/70">
                {windowHost}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-cream/45">
                {project.status === "live" ? "Live UI" : "Local UI"}
              </span>
            </div>
            <div
              className="relative w-full overflow-hidden"
              style={
                project.id === "resumeforge"
                  ? { aspectRatio: "2560 / 1670" }
                  : { aspectRatio: "4 / 3" }
              }
            >
              <Image
                src={`/projects/${project.id}.png`}
                alt={`${project.name} application homepage`}
                width={2560}
                height={1920}
                priority
                className="h-auto w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Body with Sticky TOC */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[200px_1fr] lg:gap-14 lg:py-16">
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-6">
            <CaseStudyToc sections={navSections} accent={project.accent} />

            <div className="rounded-xl border border-line bg-cream-2/45 p-4 text-xs">
              <div className="font-bold uppercase tracking-[0.14em] text-ink">
                Build Type
              </div>
              <p className="mt-1 text-ink-soft">{study.kind}</p>
            </div>
          </div>
        </aside>

        <article className="min-w-0 space-y-16">
          {/* 01 Problem & Constraints */}
          <section id="problem" className="scroll-mt-24">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              01 · Context & Constraints
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Why It Was Built
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink/90">
              <InlineCodeText text={study.problem.summary} />
            </p>

            <div className="mt-6 rounded-2xl border border-line bg-cream-2/45 p-5 sm:p-6">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink">
                Hard System Constraints
              </div>
              <ul className="mt-3.5 space-y-3">
                {study.problem.constraints.map((c) => (
                  <li key={c} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: project.accent }}
                    />
                    <span>
                      <InlineCodeText text={c} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 02 Architecture */}
          <section id="architecture" className="scroll-mt-24 border-t border-line pt-12">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              02 · Pipeline & Data Flow
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              System Architecture
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
              <InlineCodeText text={study.architecture.summary} />
            </p>

            <div className="mt-6 space-y-3">
              {study.architecture.flow.map((step, idx) => (
                <div
                  key={step.stage}
                  className="rounded-2xl border border-line bg-white/50 p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-ink font-mono text-[11px] font-bold text-cream"
                        style={{ boxShadow: `0 0 0 2px ${project.accent}33` }}
                      >
                        {idx + 1}
                      </span>
                      <h3 className="font-display text-base font-extrabold tracking-tight text-ink sm:text-lg">
                        {step.stage.replace(/^\d+\s*·\s*/, "")}
                      </h3>
                    </div>
                    <span className="rounded-md border border-line bg-cream-2/75 px-2.5 py-1 font-mono text-[11px] text-ink-soft">
                      {step.tech}
                    </span>
                  </div>
                  <p className="mt-3 pl-9 text-sm leading-relaxed text-ink-soft">
                    <InlineCodeText text={step.detail} />
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 03 Key Decisions & Trade-offs */}
          <section id="decisions" className="scroll-mt-24 border-t border-line pt-12">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              03 · Engineering Choices
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Core Decisions & Trade-offs
            </h2>

            <div className="mt-6 space-y-5">
              {study.decisions.map((d) => (
                <div
                  key={d.title}
                  className="rounded-2xl border border-line bg-cream-2/35 p-6"
                >
                  <h3 className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                    {d.title}
                  </h3>
                  <div className="mt-4 grid gap-3.5 text-sm leading-relaxed">
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                        Context
                      </span>
                      <p className="mt-0.5 text-ink-soft">
                        <InlineCodeText text={d.context} />
                      </p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
                        Decision
                      </span>
                      <p className="mt-0.5 text-ink/90">
                        <InlineCodeText text={d.decision} />
                      </p>
                    </div>
                    <div className="border-t border-line pt-3">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: project.accent }}
                        />
                        Measured Impact
                      </span>
                      <p className="mt-0.5 font-medium text-ink">
                        <InlineCodeText text={d.impact} />
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 04 Benchmarks */}
          <section id="benchmarks" className="scroll-mt-24 border-t border-line pt-12">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              04 · Quantitative Evaluation
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {study.benchmarks.title}
            </h2>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white/55">
              <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-line bg-cream-2/70">
                    {study.benchmarks.headers.map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-ink"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {study.benchmarks.rows.map((row) => (
                    <tr key={row[0]} className="transition hover:bg-cream-2/30">
                      {row.map((cell, cIdx) => (
                        <td
                          key={`${row[0]}-${cIdx}`}
                          className={
                            cIdx === 0
                              ? "px-4 py-3 font-semibold text-ink"
                              : "px-4 py-3 font-mono text-xs tabular-nums text-ink-soft"
                          }
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              <InlineCodeText text={study.benchmarks.caption} />
            </p>
          </section>

          {/* 05 Debugging Post-Mortems */}
          <section id="debugging" className="scroll-mt-24 border-t border-line pt-12">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              05 · Production Post-Mortems
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Bugs, Bottlenecks & Fixes
            </h2>

            <div className="mt-6 space-y-5">
              {study.challenges.map((ch) => (
                <div
                  key={ch.title}
                  className="rounded-2xl border border-line bg-white/45 p-6"
                  style={{ borderLeftWidth: 3, borderLeftColor: project.accent }}
                >
                  <h3 className="font-display text-base font-extrabold text-ink sm:text-lg">
                    {ch.title}
                  </h3>
                  <dl className="mt-4 space-y-2.5 text-sm leading-relaxed">
                    <div>
                      <dt className="inline font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                        Symptom:{" "}
                      </dt>
                      <dd className="inline text-ink-soft">
                        <InlineCodeText text={ch.symptom} />
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                        Root cause:{" "}
                      </dt>
                      <dd className="inline text-ink-soft">
                        <InlineCodeText text={ch.rootCause} />
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                        Fix:{" "}
                      </dt>
                      <dd className="inline text-ink/90">
                        <InlineCodeText text={ch.fix} />
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </section>

          {/* 06 Honest Scope & Takeaway */}
          <section id="limitations" className="scroll-mt-24 border-t border-line pt-12">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              06 · Known Gaps & Retrospective
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Current Limitations & Takeaway
            </h2>

            <ul className="mt-5 space-y-3">
              {study.limitations.map((lim) => (
                <li key={lim} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/40" />
                  <span>
                    <InlineCodeText text={lim} />
                  </span>
                </li>
              ))}
            </ul>

            <blockquote
              className="mt-8 rounded-2xl border border-line bg-cream-2/60 p-6 text-base font-medium leading-relaxed text-ink sm:p-7 sm:text-lg"
              style={{ borderLeftWidth: 4, borderLeftColor: project.accent }}
            >
              <InlineCodeText text={study.takeaway} />
            </blockquote>
          </section>

          {/* Previous / Next Footer Switcher */}
        </article>
      </div>
    </main>
  );
}
