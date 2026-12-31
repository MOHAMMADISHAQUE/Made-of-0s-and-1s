"use client";

import { useEffect, useRef } from "react";

const LINKS = [
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Reach out" },
];

export default function Nav() {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The glass lens follows hover, and otherwise rests on the section in view.
    const bubble = nav.querySelector<HTMLSpanElement>(".bubble")!;
    const links = [...nav.querySelectorAll<HTMLAnchorElement>("a")];
    let current: HTMLAnchorElement | null = null;
    function lensTo(a: HTMLAnchorElement | null) {
      if (!a) { bubble.style.opacity = "0"; return; }
      bubble.style.opacity = "1";
      bubble.style.width = a.offsetWidth + "px";
      bubble.style.transform = "translateX(" + (a.offsetLeft - 5) + "px)";
    }
    const offs: (() => void)[] = [];
    function on(el: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) {
      el.addEventListener(type, fn, opts);
      offs.push(() => el.removeEventListener(type, fn, opts));
    }
    links.forEach(a => {
      on(a, "mouseenter", () => lensTo(a));
      on(a, "focus", () => lensTo(a));
    });
    on(nav, "mouseleave", () => lensTo(current));
    on(nav, "focusout", () => lensTo(current));

    const byId: Record<string, HTMLAnchorElement> = Object.fromEntries(links.map(a => [a.hash.slice(1), a]));
    function setCurrent(a: HTMLAnchorElement | null) {
      if (a === current) return;
      current = a;
      links.forEach(l => l.setAttribute("aria-current", String(l === current)));
      lensTo(current);
    }
    const seen = new Map<string, boolean>();
    const inView = () => byId[["contact", "projects", "experience", "skills"].find(k => seen.get(k)) ?? ""] ?? null;
    let travelling = false;
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => seen.set(e.target.id, e.isIntersecting));
      if (!travelling) setCurrent(inView());   // sections passed on the way to a clicked one don't steal the lens
    }, { rootMargin: "-45% 0px -50% 0px" });
    LINKS.forEach(({ id }) => spy.observe(document.getElementById(id)!));
    on(window, "resize", () => lensTo(current));

    // Always open at the top: no restored scroll position, no leftover #section in the address.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    scrollTo(0, 0);

    // A nav click glides straight to its section. Mandatory snapping is paused for the trip (it
    // otherwise fights a long smooth scroll and can land on a neighbour) and restored once still.
    const root = document.documentElement;
    let settle = 0;
    function arrive() {
      travelling = false;
      root.style.scrollSnapType = "";
      setCurrent(inView());
    }
    on(window, "scroll", () => {
      if (!travelling) return;
      clearTimeout(settle);
      settle = window.setTimeout(arrive, 160);
    }, { passive: true });
    links.forEach(a => on(a, "click", e => {
      e.preventDefault();
      const target = document.getElementById(a.hash.slice(1))!;
      travelling = true;
      setCurrent(a);
      root.style.scrollSnapType = "none";
      scrollTo({ top: Math.round(target.getBoundingClientRect().top + scrollY), behavior: reduce ? "auto" : "smooth" });
      clearTimeout(settle);
      settle = window.setTimeout(arrive, 400);   // in case the page was already there and no scroll fires
    }));

    return () => {
      offs.forEach(off => off());
      spy.disconnect();
      clearTimeout(settle);
      root.style.scrollSnapType = "";
    };
  }, []);

  return (
    <nav className="nav" ref={navRef} aria-label="Main">
      <span className="bubble" aria-hidden="true" />
      {LINKS.map(({ id, label }) => (
        <a href={`#${id}`} key={id}>{label}</a>
      ))}
    </nav>
  );
}
