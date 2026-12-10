import { useEffect } from 'react'
import { Link, useRouter } from '../router'
import { services } from '../data'
import { ArrowIcon, PageIntro, PageShell } from '../components/SiteLayout'

export function ServicesPage() {
  const { pathname } = useRouter()

  useEffect(() => {
    const params = new URLSearchParams(pathname.split('?')[1] ?? '')
    const focus = params.get('focus')
    if (focus) {
      window.setTimeout(() => {
        const row = Array.from(document.querySelectorAll<HTMLElement>('[data-service]')).find((item) => item.dataset.service === focus)
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        row?.scrollIntoView({ behavior, block: 'center' })
      }, 0)
    }
  }, [pathname])

  return (
    <PageShell className="services-page">
      <PageIntro
        index="02"
        label="OUR SERVICES"
        title={<>The right work,<br /><em>for your next step.</em></>}
        description="A focused set of construction and development services for residential, villa and commercial projects in Hyderabad."
        image="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=85"
        imageAlt="Illustrative architectural interior and material detail"
        imageCaption="Illustrative architectural photography · Not a Sky Rise project"
        action={<Link className="button button-dark" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>}
      />
      <section className="services-intro section-pad">
        <div className="section-marker"><span>01</span> / THE SCOPE</div>
        <div><p className="eyebrow">FROM AN IDEA TO A BUILT SPACE</p><h2>Different projects.<br /><em>One considered approach.</em></h2><p>Every project has its own requirements. Explore the services below, then tell us what you are planning so we can discuss the right next step.</p></div>
      </section>
      <section className="service-catalog">
        <ServiceGroup range="01—03" title="Building" summary="Homes, villas and commercial projects." items={services.slice(0, 3)} />
        <ServiceGroup range="04—06" title="Renewal & engineering" summary="Existing spaces, civil and structural scope." items={services.slice(3, 6)} />
        <ServiceGroup range="07—09" title="Design & institutional" summary="Planning, interiors and institutional requirements." items={services.slice(6)} />
      </section>
      <section className="services-contact">
        <p className="eyebrow eyebrow-light">HAVE A PROJECT IN MIND?</p><h2>Let’s talk about<br /><em>what you need.</em></h2><p>Share your requirements and request a site visit. We’ll take it from there.</p>
        <Link className="button button-light" to="/contact#site-visit">Discuss your project <ArrowIcon /></Link>
      </section>
    </PageShell>
  )
}

function ServiceGroup({ range, title, summary, items }: {
  range: string
  title: string
  summary: string
  items: (typeof services)[number][]
}) {
  const headingId = `service-group-${range.slice(0, 2)}`

  return (
    <section className="service-group" aria-labelledby={headingId}>
      <div className="service-group-label">
        <span>{range}</span>
        <h2 id={headingId}>{title}</h2>
        <p>{summary}</p>
      </div>
      <div className="service-group-rows">
        {items.map((service) => <ServiceRow key={service.number} {...service} />)}
      </div>
    </section>
  )
}

function ServiceRow({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <article className="catalog-row" data-service={title}>
      <span className="catalog-number">{number}</span>
      <div><h3>{title}</h3><p>{description}</p></div>
      <Link to={`/contact?project=${encodeURIComponent(title)}#site-visit`} aria-label={`Enquire about ${title}`}><ArrowIcon /></Link>
    </article>
  )
}
