"use client";

import { useEffect, useRef } from "react";

const NAME_LINES = ["MOHAMMAD", "ISHAQUE"];

// Cut out of the fresco (public domain, 1512), 750 x 220 px, served from /public. Red: 0 = outside
// the hand, 1..255 = ink. Ink is highest at the silhouette and along the painted edges where one
// finger meets another, so the digits alone draw the anatomy, with no outline.
const HANDS_SRC = "/hands.png";
const SW = 750, SH = 220, SPLIT = 360;      // columns left of SPLIT are Adam's hand
const GAP = 120, PADY = 8;                 // hands pulled apart by GAP to make room for the name
const OX = 31;                              // left pad that puts the fingertip midpoint, and the name, at dead centre
const W = OX + SW + GAP, H = SH + PADY * 2; // world units; matches the .stage aspect-ratio
const TIPS = [[OX + 355, 118.5 + PADY], [OX + 364 + GAP, 106.5 + PADY]];
const MID = [(TIPS[0][0] + TIPS[1][0]) / 2, (TIPS[0][1] + TIPS[1][1]) / 2];
const INTRO = 1.6;      // seconds for the hands to fill, shoulder to fingertip
const NAME_AT = 1.6;    // name starts decoding; the title rises with it

type Cell = { cx: number; cy: number; side: number; ink: number; tipD: number; ch: string; reveal: number; next: number; alpha: number };

export default function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const belowRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current!, cv = cvRef.current!, nameEl = nameRef.current!;
    const below = belowRef.current!, role = roleRef.current!, title = titleRef.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true, raf = 0, nameTimer = 0, roleTimer = 0, rs = 0;

    const rootStyle = getComputedStyle(document.documentElement);
    const monoFamily = rootStyle.getPropertyValue("--font-geist-mono").trim() || "ui-monospace, monospace";
    const dotoFamily = rootStyle.getPropertyValue("--font-doto").trim() || monoFamily;
    const bodyFamily = rootStyle.getPropertyValue("--font-geist").trim() || "system-ui, sans-serif";
    const digit = rootStyle.getPropertyValue("--digit").trim();

    // Centre the title under the name by the letters themselves, not their boxes: letter-spacing and
    // the dot-matrix glyphs' side bearings put the ink a few pixels off the box centre. Each offset
    // (ink centre minus box centre) is measured once while the full name is laid out, stored in em
    // so it scales with the text, and reused on every resize.
    const ruler = document.createElement("canvas").getContext("2d")!;
    let nameInkEm = 0, titleInkEm = 0;
    function inkCentre(el: HTMLElement, font: string) {
      ruler.font = font;
      let left = Infinity, right = -Infinity;
      el.querySelectorAll<HTMLElement>("[data-ink]").forEach(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        const x = range.getBoundingClientRect().left;   // where the text starts
        const m = ruler.measureText(node.textContent || "");
        left = Math.min(left, x - m.actualBoundingBoxLeft);
        right = Math.max(right, x + m.actualBoundingBoxRight);
      });
      return (left + right) / 2;
    }
    function measureInk() {
      const nameSize = parseFloat(getComputedStyle(nameEl).fontSize);
      const titleSize = parseFloat(getComputedStyle(title).fontSize);
      const n = nameEl.getBoundingClientRect(), t = title.getBoundingClientRect();
      nameInkEm = (inkCentre(nameEl, "900 " + nameSize + "px " + dotoFamily) - (n.left + n.width / 2)) / nameSize;
      titleInkEm = (inkCentre(role, "600 " + titleSize + "px " + bodyFamily) - (t.left + t.width / 2)) / titleSize;
    }
    function alignBelow() {
      below.style.transform = "";
      const n = nameEl.getBoundingClientRect(), t = title.getBoundingClientRect();
      const nameX = n.left + n.width / 2 + nameInkEm * parseFloat(getComputedStyle(nameEl).fontSize);
      const titleX = t.left + t.width / 2 + titleInkEm * parseFloat(getComputedStyle(title).fontSize);
      const dx = nameX - titleX;
      if (Math.abs(dx) > 0.25) below.style.transform = "translateX(" + dx.toFixed(2) + "px)";
    }
    addEventListener("resize", alignBelow);

    let tone: Uint8Array | null = null;
    let sw = 0, sh = 0, s = 1, dpr = 1, cell = 4, cells: Cell[] = [], t0 = 0;
    const mouse = { x: -9999, y: -9999 };

    function loadSource() {
      return new Promise<void>(res => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas");
          c.width = SW; c.height = SH;
          const cc = c.getContext("2d")!;
          cc.drawImage(img, 0, 0);
          const d = cc.getImageData(0, 0, SW, SH).data;
          tone = new Uint8Array(SW * SH);
          for (let i = 0; i < SW * SH; i++) tone[i] = d[i * 4];
          res();
        };
        img.src = HANDS_SRC;
      });
    }

    // Sample one grid cell: coverage, and ink as a blend of its strongest and average value.
    function sampleCell(wx0: number, wy0: number, size: number) {
      const t = tone!;
      wx0 -= OX;
      let side = -1, ox = 0;
      const cx = wx0 + size / 2;
      if (cx < SPLIT) { side = 0; ox = 0; }
      else if (cx - GAP >= SPLIT) { side = 1; ox = GAP; }
      else return null;
      const x0 = Math.max(0, Math.floor(wx0 - ox)), x1 = Math.min(SW, Math.ceil(wx0 + size - ox));
      const y0 = Math.max(0, Math.floor(wy0 - PADY)), y1 = Math.min(SH, Math.ceil(wy0 + size - PADY));
      let n = 0, inside = 0, tsum = 0, tmax = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = y * SW + x; n++;
        if (t[i]) { inside++; tsum += t[i]; if (t[i] > tmax) tmax = t[i]; }
      }
      if (!n || inside / n < 0.45) return null;
      return { side, ink: 0.5 * (tmax - 1) / 254 + 0.5 * (tsum / inside - 1) / 254 };
    }

    function build() {
      const r = stage.getBoundingClientRect();
      sw = r.width; sh = r.height; s = sw / W;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(sw * dpr); cv.height = Math.round(sh * dpr);
      cell = Math.max(4, Math.round(sw / 340));
      const cols = Math.ceil(sw / cell), rows = Math.ceil(sh / cell);
      const size = cell / s;

      const maxTip = [0, 0];
      const raw: Omit<Cell, "ch" | "reveal" | "next" | "alpha">[] = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const g = sampleCell(x * size, y * size, size);
        if (!g) continue;
        const cx = (x + 0.5) * cell, cy = (y + 0.5) * cell;
        const tip = TIPS[g.side];
        const tipD = Math.hypot(cx - tip[0] * s, cy - tip[1] * s);
        if (tipD > maxTip[g.side]) maxTip[g.side] = tipD;
        raw.push({ cx, cy, side: g.side, ink: g.ink, tipD });
      }
      const now = performance.now();
      cells = raw.map(c => ({
        ...c,
        ch: Math.random() < 0.5 ? "0" : "1",
        reveal: (1 - c.tipD / maxTip[c.side]) * INTRO + Math.random() * 0.1,
        next: now + Math.random() * 1500,
        alpha: 0.16 + 0.8 * Math.pow(c.ink, 0.9),
      }));
    }

    // Digits near an edge flip faster, so the contour of the hand shimmers.
    function interval(c: Cell) {
      return (1400 + Math.random() * 4200) * (1 - 0.45 * c.ink);
    }

    function frame(now: number) {
      if (!alive) return;
      const t = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, sw, sh);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = digit;
      ctx.font = "500 " + Math.round(cell * 1.1) + "px " + monoFamily;
      const R = 80, R2 = R * R;
      for (const c of cells) {
        if (!reduce && t < c.reveal) continue;
        const dx = c.cx - mouse.x, dy = c.cy - mouse.y, md = dx * dx + dy * dy;
        if (!reduce) {
          if (now > c.next) { c.ch = c.ch === "0" ? "1" : "0"; c.next = now + interval(c); }
          if (md < R2 && Math.random() < 0.3) c.ch = c.ch === "0" ? "1" : "0";
        }
        ctx.globalAlpha = c.alpha * (reduce ? 1 : Math.min(1, (t - c.reveal) / 0.25));
        ctx.fillText(c.ch, c.cx, c.cy);
      }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(frame);
    }

    // Name: every letter scrambles through 0/1, then locks in left to right.
    nameEl.style.left = (MID[0] / W * 100) + "%";
    nameEl.style.top = (MID[1] / H * 100) + "%";
    const spans = [...nameEl.querySelectorAll<HTMLSpanElement>("span.ch")];
    function decodeName() {
      clearInterval(nameTimer);
      if (reduce) {
        spans.forEach(sp => { sp.textContent = sp.dataset.ch!; sp.classList.remove("live"); });
        nameEl.classList.add("ready");
        return;
      }
      spans.forEach(sp => { sp.textContent = ""; sp.classList.remove("live"); });
      nameEl.classList.add("ready");
      const start = performance.now() + NAME_AT * 1000;
      nameTimer = window.setInterval(() => {
        const el = performance.now() - start;
        if (el < 0) return;
        let done = 0;
        spans.forEach((sp, i) => {
          const lockAt = 380 + i * 70;
          if (el >= lockAt) { sp.textContent = sp.dataset.ch!; sp.classList.remove("live"); done++; }
          else if (el >= i * 25) { sp.textContent = Math.random() < 0.5 ? "0" : "1"; sp.classList.add("live"); }
        });
        if (done === spans.length) clearInterval(nameTimer);
      }, 45);
    }

    function play() {
      t0 = performance.now();
      build();
      measureInk();   // while the full name is still laid out, before the decode blanks it
      decodeName();
      role.classList.remove("in");
      void role.offsetWidth;
      alignBelow();
      roleTimer = window.setTimeout(() => { alignBelow(); role.classList.add("in"); }, reduce ? 0 : NAME_AT * 1000);
      if (reduce) frame(performance.now());
    }

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = mouse.y = -9999; };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => {
      if (!tone) return;
      clearTimeout(rs);
      rs = window.setTimeout(() => { const keep = t0; build(); t0 = keep; if (reduce) frame(performance.now()); }, 120);
    });
    ro.observe(stage);

    const fontsReady = document.fonts?.load
      ? Promise.all([
          document.fonts.load("500 12px " + monoFamily),
          document.fonts.load("900 12px " + dotoFamily),
          document.fonts.load("600 12px " + bodyFamily),
        ]).catch(() => {})
      : Promise.resolve();
    Promise.all([fontsReady, loadSource()]).then(() => {
      if (!alive) return;
      play();
      if (!reduce) raf = requestAnimationFrame(frame);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearInterval(nameTimer);
      clearTimeout(roleTimer);
      clearTimeout(rs);
      ro.disconnect();
      removeEventListener("resize", alignBelow);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <main className="hero snap here" id="top">
      <div className="stage-wrap">
        <div className="stage" ref={stageRef}>
          <canvas ref={cvRef} aria-hidden="true" />
          <h1 className="name" ref={nameRef} aria-label="Mohammad Ishaque">
            {NAME_LINES.map(line => (
              <span className="line" aria-hidden="true" key={line}>
                {[...line].map((ch, i) => (
                  <span className="ch" data-ch={ch} data-ink key={i}>{ch}</span>
                ))}
              </span>
            ))}
          </h1>
        </div>
      </div>
      <div className="below" ref={belowRef}>
        <p className="role" ref={roleRef}>
          <span className="r-title" ref={titleRef} data-ink>Forward Deployed Engineer</span>
          <span className="r-line">I turn ideas into production AI products and solutions.</span>
        </p>
      </div>
    </main>
  );
}
