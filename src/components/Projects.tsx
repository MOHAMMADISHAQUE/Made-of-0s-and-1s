import { projects, type Project } from "@/data/projects";

function ProjectCard({ project }: { project: Project }) {
  const body = (
    <>
      <h3>{project.title}</h3>
      <p>{project.summary}</p>
      <div className="tags">{project.tech.map(t => <span key={t}>{t}</span>)}</div>
      {project.href && <span className="go">View project ↗</span>}
    </>
  );
  return project.href ? (
    <a className="project reveal" href={project.href} target="_blank" rel="noopener">{body}</a>
  ) : (
    <div className="project reveal">{body}</div>
  );
}

export default function Projects() {
  return (
    <section className="section snap" id="projects" aria-labelledby="projects-h">
      <div className="wrap">
        <header className="head reveal">
          <span className="eyebrow">Projects</span>
          <h2 id="projects-h">Selected work</h2>
        </header>
        {projects.length ? (
          <div className="projects">
            {projects.map(p => <ProjectCard project={p} key={p.title} />)}
          </div>
        ) : (
          <div className="empty reveal">
            <p className="msg">Being added soon<span className="caret" aria-hidden="true" /></p>
            <p>Case studies are on their way, with the problem, what I built and what it changed.</p>
          </div>
        )}
      </div>
    </section>
  );
}
