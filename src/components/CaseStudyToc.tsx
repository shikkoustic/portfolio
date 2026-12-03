"use client";

import { useEffect, useState } from "react";

export type TocSection = {
  id: string;
  label: string;
};

export default function CaseStudyToc({
  sections,
  accent,
}: {
  sections: TocSection[];
  accent: string;
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    if (sections.length === 0) return;

    let raf = 0;
    const updateActive = () => {
      raf = 0;
      const doc = document.documentElement;
      const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 28;
      if (atBottom) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      const threshold = 150;
      let current = sections[0].id;
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = sec.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft">
        On this page
      </div>
      <ul className="mt-3 space-y-1.5 border-l border-line pl-3.5 text-xs">
        {sections.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(sec.id)}
                className={
                  isActive
                    ? "-ml-[15px] flex items-center gap-2 border-l-2 py-1 pl-[13px] font-bold text-ink transition"
                    : "block py-1 font-medium text-ink-soft transition hover:text-ink"
                }
                style={isActive ? { borderColor: accent } : undefined}
              >
                {isActive && (
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: accent }}
                  />
                )}
                <span>{sec.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
