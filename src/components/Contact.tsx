"use client";

import { useRef, useState } from "react";

const EMAIL = "mohammadishaque032@gmail.com";

export default function Contact() {
  const addrRef = useRef<HTMLSpanElement>(null);
  const [label, setLabel] = useState("Copy email");
  const timer = useRef(0);

  function flash(text: string, ms: number) {
    setLabel(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLabel("Copy email"), ms);
  }

  // Clipboard first; where that is refused, select the address so ⌘C works.
  function copy() {
    const select = () => {
      const r = document.createRange();
      r.selectNodeContents(addrRef.current!);
      const sel = getSelection()!;
      sel.removeAllRanges(); sel.addRange(r);
      flash("Selected, press ⌘C", 2400);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(EMAIL).then(() => flash("Copied", 1800), select);
    else select();
  }

  return (
    <section className="section snap" id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <header className="head reveal">
          <span className="eyebrow">Reach out</span>
          <h2 id="contact-h">Let&apos;s build something</h2>
          <p>Have a product to ship or a role to talk about? Email is the fastest way to reach me.</p>
        </header>
        <div className="contact-grid">
          <div className="mail reveal">
            <span className="eyebrow">Email</span>
            <span className="addr" ref={addrRef}>{EMAIL}</span>
            <div className="actions">
              <button className="btn" type="button" onClick={copy}>{label}</button>
              <a className="btn ghost" href="/resume.pdf" download="Mohammad-Ishaque-Resume.pdf">
                Download resume <span className="dl" aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <div className="links-list reveal">
            <a href="https://linkedin.com/in/mohammadishaque1" target="_blank" rel="noopener">LinkedIn <span>/in/mohammadishaque1 <span className="arr">↗</span></span></a>
            <a href="https://github.com/MOHAMMADISHAQUE" target="_blank" rel="noopener">GitHub <span>/MOHAMMADISHAQUE <span className="arr">↗</span></span></a>
            <a href="https://leetcode.com/u/Md_Ishaaque" target="_blank" rel="noopener">LeetCode <span>/u/Md_Ishaaque <span className="arr">↗</span></span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
