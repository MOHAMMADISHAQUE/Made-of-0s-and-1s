"use client";

import { useEffect } from "react";

// Page-wide motion: one screen at a time, and blocks that fade up as they scroll in.
export default function PageEffects() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // A screen counts as current once it fills more than half the viewport; the others fade away.
    const screenIO = new IntersectionObserver(es => es.forEach(e => {
      const share = e.intersectionRect.height / (e.rootBounds ? e.rootBounds.height : innerHeight);
      e.target.classList.toggle("here", share > 0.5);
    }), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    document.querySelectorAll(".snap").forEach(el => screenIO.observe(el));

    // Siblings in a list follow each other by 70 ms.
    const blocks = [...document.querySelectorAll<HTMLElement>(".reveal")];
    let io: IntersectionObserver | null = null;
    if (reduce) blocks.forEach(b => b.classList.add("in"));
    else {
      blocks.forEach(b => {
        const sibs = [...b.parentElement!.children].filter(c => c.classList.contains("reveal"));
        b.style.transitionDelay = Math.min(sibs.indexOf(b) * 70, 420) + "ms";
      });
      io = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io!.unobserve(e.target); }
      }), { rootMargin: "0px 0px -8% 0px" });
      blocks.forEach(b => io!.observe(b));
    }

    return () => {
      screenIO.disconnect();
      io?.disconnect();
    };
  }, []);

  return null;
}
