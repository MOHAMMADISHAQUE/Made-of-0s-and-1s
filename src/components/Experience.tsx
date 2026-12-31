"use client";

import { useEffect, useRef } from "react";

export default function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null);

  // A rail draws down the timeline as you scroll, each entry's dot lights as the rail reaches it,
  // and the headline numbers count up the first time they come into view.
  useEffect(() => {
    const timeline = timelineRef.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jobs = [...timeline.querySelectorAll<HTMLElement>(".job")];
    function railTick() {
      const r = timeline.getBoundingClientRect(), mark = innerHeight * 0.62;
      timeline.style.setProperty("--tp", Math.min(1, Math.max(0, (mark - r.top) / r.height)).toFixed(4));
      jobs.forEach(j => j.classList.toggle("lit", j.getBoundingClientRect().top + 40 < mark));
    }
    let railQueued = false, railFrame = 0;
    const onScroll = () => {
      if (railQueued) return;
      railQueued = true;
      railFrame = requestAnimationFrame(() => { railQueued = false; railTick(); });
    };
    addEventListener("scroll", onScroll, { passive: true });
    railTick();

    const frames = new Set<number>();
    const counter = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      counter.unobserve(e.target);
      const el = e.target as HTMLElement, to = Number(el.dataset.to);
      if (reduce) { el.textContent = String(to); return; }
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / 1400);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) frames.add(requestAnimationFrame(step));
      };
      frames.add(requestAnimationFrame(step));
    }), { threshold: 1 });
    timeline.querySelectorAll(".count").forEach(el => counter.observe(el));

    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(railFrame);
      frames.forEach(cancelAnimationFrame);
      counter.disconnect();
    };
  }, []);

  return (
    <section className="section snap" id="experience" aria-labelledby="experience-h">
      <div className="wrap">
        <header className="head reveal">
          <span className="eyebrow">Experience</span>
          <h2 id="experience-h">Where I&apos;ve worked</h2>
        </header>
        <p className="summary reveal">Forward Deployed Engineer with 2 years of experience in full-stack development and building AI-powered enterprise solutions, across Generative AI, RAG architectures and agent workflows, deployed in enterprise environments.</p>
        <div className="timeline" ref={timelineRef}>
          <span className="rail" aria-hidden="true" />
          <article className="job reveal">
            <div className="when"><span>Jun 2026 – Present</span><span>Bengaluru, India</span></div>
            <div>
              <h3>Forward Deployed Engineer</h3>
              <p className="org">Emergent</p>
              <ul>
                <li>Turn customer vision into production AI products across voice automation, enterprise RAG, agentic workflows and business process automation, owning discovery, scoping, architecture, build, integration and deployment.</li>
                <li>Delivered <strong><span className="count" data-to="50">50</span>+ AI-powered SaaS and Agents-as-a-Service products</strong> with RAG pipelines, LLM orchestration and agentic workflows, using <strong>LangGraph, MCP, n8n and vector databases</strong>.</li>
                <li>Engineered internal development infrastructure, including <strong>CI/CD automation</strong> and <strong>deployment workflows</strong>, that made Emergent a core development backbone.</li>
                <li>Drive production engineering on enterprise AI deployments, tracing failures across <strong>LLM orchestration, agent-tool interactions</strong>, backend services and data pipelines, and turning root causes into reliability improvements.</li>
                <li>Architect deployments around customer infrastructure and compliance, <strong>configuring VPCs, isolated environments and deployment manifests</strong>.</li>
              </ul>
            </div>
          </article>
          <article className="job reveal">
            <div className="when"><span>Jun 2025 – Jun 2026</span><span>Bengaluru, India</span></div>
            <div>
              <h3>Software Engineer</h3>
              <p className="org">Recrosoft Technologies</p>
              <ul>
                <li>Used AI-driven deployment agents to run end-to-end releases on the <strong>FARM stack (FastAPI, React, MongoDB)</strong>, improving deployment efficiency and release consistency.</li>
                <li>Developed a GTM strategy agent that researches a product and produces ICP analysis, channel recommendations and a staged plan through a multi-step LLM workflow.</li>
                <li>Built a living knowledge base that continuously updates and surfaces relevant information, improving user retention by <strong><span className="count" data-to="35">35</span>%</strong>.</li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
