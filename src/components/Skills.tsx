import type { CSSProperties } from "react";
import { skillGroups } from "@/data/skills";

export default function Skills() {
  return (
    <section className="section snap" id="skills" aria-labelledby="skills-h">
      <div className="wrap">
        <header className="head reveal">
          <span className="eyebrow">Skills</span>
          <h2 id="skills-h">What I build with</h2>
          <p>Two years across full-stack engineering and applied AI, from the database to the agent.</p>
        </header>
        <div className="skills">
          {skillGroups.map(group => (
            <div className={"sk-card reveal" + (group.wide ? " wide" : "")} key={group.title}>
              <h3>{group.title}</h3>
              <div className="sk-list">
                {group.skills.map(skill =>
                  skill.icon ? (
                    <span className="sk" style={{ "--brand": skill.brand } as CSSProperties} key={skill.label}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={skill.icon} /></svg>
                      {skill.label}
                    </span>
                  ) : (
                    <span className="sk plain" key={skill.label}>{skill.label}</span>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
