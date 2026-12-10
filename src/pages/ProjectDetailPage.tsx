import { Link } from '../router'
import { projects } from '../data'
import { ArrowIcon, PageShell } from '../components/SiteLayout'

export function ProjectDetailPage({ slug }: { slug: string }) {
  const project = projects.find((item) => item.slug === slug)

  if (!project) {
    return (
      <PageShell className="project-detail-page">
        <section className="project-detail-empty">
          <p className="eyebrow">PROJECT INFORMATION</p>
          <h1>This project<br /><em>is not published.</em></h1>
          <p>We only publish verified project details and approved photographs. Please return to the portfolio or contact us about your own project.</p>
          <div className="detail-actions"><Link className="button button-dark" to="/projects">Back to projects <ArrowIcon /></Link><Link className="underlined-link" to="/contact#site-visit">Contact us <ArrowIcon /></Link></div>
        </section>
      </PageShell>
    )
  }

  return <ProjectDetail project={project} />
}

export function ProjectDetail({ project }: { project: (typeof projects)[number] }) {
  const images = project.images ?? []
  const [heroImage, ...galleryImages] = images

  return (
    <PageShell className="project-detail-page">
      <section className="project-detail-header">
        <Link className="detail-back-link" to="/projects"><ArrowIcon /> Back to projects</Link>
        <p className="eyebrow">PROJECT{project.category ? ` / ${project.category}` : ''}</p>
        <h1>{project.title}</h1>
        {project.location && <p className="project-detail-location">{project.location}</p>}
      </section>
      {heroImage ? (
        <figure className="project-detail-hero">
          <img src={heroImage.src} alt={heroImage.alt || `${project.title} project photograph`} fetchPriority="high" />
          <figcaption>{project.title} · Approved project photography</figcaption>
        </figure>
      ) : (
        <div className="project-image-unavailable">
          <span>Approved project imagery has not been supplied.</span>
        </div>
      )}
      <section className="detail-description section-pad" aria-labelledby="project-overview-heading">
        <div className="detail-description-heading">
          <p className="eyebrow">PROJECT OVERVIEW</p>
          <h2 id="project-overview-heading">The details<br /><em>that are confirmed.</em></h2>
        </div>
        <div className="detail-description-content">
          {project.scope && <article><p className="eyebrow">CONFIRMED SCOPE</p><p>{project.scope}</p></article>}
          {project.description && <article><p className="eyebrow">ABOUT THIS PROJECT</p><p>{project.description}</p></article>}
          {!project.scope && !project.description && <p className="detail-information-pending">Further project information will be added when confirmed for publication.</p>}
        </div>
      </section>
      {galleryImages.length > 0 && (
        <section className="project-gallery section-pad" aria-labelledby="project-gallery-heading">
          <div className="project-gallery-heading">
            <p className="eyebrow">PROJECT PHOTOGRAPHY</p>
            <h2 id="project-gallery-heading">A closer <em>look.</em></h2>
          </div>
          <div className="project-gallery-grid">
            {galleryImages.map((image) => (
              <figure className="detail-gallery-image" key={image.src}>
                <img src={image.src} alt={image.alt || `${project.title} project photograph`} loading="lazy" />
              </figure>
            ))}
          </div>
        </section>
      )}
      <section className="inner-cta"><div><p className="eyebrow">YOUR PROJECT, NEXT</p><h2>Let’s discuss<br /><em>what you have in mind.</em></h2></div><Link className="button button-dark" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link></section>
    </PageShell>
  )
}
