"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      virtualScroll: (data) => {
        // When swiping horizontally across the 3D cylinder, ignore minor vertical
        // bleed so the ring rotates cleanly without nudging vertical scroll.
        if (
          Math.abs(data.deltaX) > Math.abs(data.deltaY) &&
          data.event.target instanceof Element &&
          data.event.target.closest("[data-work-orbit]")
        ) {
          return false;
        }
        return true;
      },
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onHashClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href")?.slice(1);
      if (!hash) return;

      // The hero is pinned with `position: sticky`, so its bounding rect stays
      // near the top of the viewport no matter how far the page has scrolled —
      // scrolling to the element itself is a no-op once past it. Scroll to the
      // document top directly instead.
      if (hash === "top") {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.0 });
        return;
      }

      const target = document.getElementById(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.0 });
    };
    document.addEventListener("click", onHashClick);

    return () => {
      document.removeEventListener("click", onHashClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
