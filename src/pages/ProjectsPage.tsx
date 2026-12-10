import { Link } from '../router'
import { ArrowIcon, PageIntro, PageShell } from '../components/SiteLayout'
import { projects } from '../data'

export function ProjectsPage() {
  return (
    <PageShell className="projects-page">
      <PageIntro
        index="03"
        label="PROJECTS"
        title={<>Work worth<br /><em>standing behind.</em></>}
        description="A considered portfolio of verified work. Project details are published only when their information and images have been confirmed."
        image="https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1800&q=85"
        imageAlt="Illustrative architectural study, not a company project"
        imageCaption="Illustrative architectural photography · Not a Sky Rise project"
      />
      <section className="portfolio-content section-pad">
        <div className="section-marker"><span>01</span> / PORTFOLIO</div>
        {projects.length > 0 ? (
          <div className="verified-project-list">
            {projects.map((project) => (
              <article className="verified-project" key={project.slug}>
                {project.images?.[0] ? (
                  <Link to={`/projects/${project.slug}`} className="verified-project-image">
                    <img src={project.images[0].src} alt={project.images[0].alt || `${project.title} project photograph`} loading="lazy" />
                  </Link>
                ) : (
                  <div className="verified-project-image verified-project-image-empty" aria-label="Approved project imagery not supplied">
                    <span>Approved project imagery not supplied</span>
                  </div>
                )}
                {(project.category || project.location) && <p className="eyebrow">{[project.category, project.location].filter(Boolean).join(' / ')}</p>}
                <h2><Link to={`/projects/${project.slug}`}>{project.title}</Link></h2>
                <Link className="underlined-link" to={`/projects/${project.slug}`}>View project <ArrowIcon /></Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="portfolio-empty">
            <span className="portfolio-empty-index">01</span>
            <div className="empty-copy">
              <p className="eyebrow">IN PREPARATION</p>
              <h2>Good work deserves<br /><em>the right story.</em></h2>
              <p>No verified projects are currently published. We share project details only after the information and photography are confirmed. If you are planning a build, start a conversation about your requirements.</p>
              <Link className="underlined-link" to="/contact#site-visit">Discuss your project <ArrowIcon /></Link>
            </div>
            <div className="empty-image">
              <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1300&q=80" alt="Illustrative architectural reference, not a Sky Rise project" loading="lazy" />
              <span>Illustrative architectural reference · Not a company project</span>
            </div>
          </div>
        )}
      </section>
      <section className="portfolio-contact"><p>Have a project in mind?</p><Link className="button button-dark" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link></section>
    </PageShell>
  )
}
