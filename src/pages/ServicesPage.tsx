import { useEffect } from 'react'
import { Link, useRouter } from '../router'
import { services } from '../data'
import { BeforeAfterSlider } from '../components/BeforeAfterSlider'
import { FounderIntroduction } from '../components/FounderIntroduction'
import { GuidedEnquiryTrigger } from '../components/GuidedEnquiry'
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
        image="https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/WhatsApp%20Image%202026-12-11%20at%206.02.45%20PM.jpeg"
        imageAlt="Illustrative architectural reference for construction services"
        imageCaption="Illustrative architectural photography · Not a Sky Rise project"
        action={<Link className="button button-dark" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>}
      />
      <section className="service-transformation section-pad" aria-labelledby="transformation-heading">
        <div className="service-transformation-heading">
          <p className="eyebrow eyebrow-light">VISION &amp; CRAFTSMANSHIP</p>
          <h2 id="transformation-heading">The Architecture of Transformation</h2>
          <p>See how thoughtful planning and construction can transform a space. Explore the difference between an unfinished structure and a refined living environment.</p>
        </div>
        <BeforeAfterSlider />
        <section className="section-pad" aria-labelledby="hyderabad-guides-heading">
        <div className="section-marker"><span>04</span> / HYDERABAD SERVICE GUIDES</div>
        <h2 id="hyderabad-guides-heading">Explore dedicated<br /><em>Hyderabad construction guides.</em></h2>
        <div className="faq-related-links">
          <Link to="/house-construction-in-hyderabad"><span>01</span>House Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/villa-construction-in-hyderabad"><span>02</span>Villa Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/commercial-building-construction-in-hyderabad"><span>03</span>Commercial Building Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/home-renovation-in-hyderabad"><span>04</span>Home Renovation in Hyderabad <ArrowIcon /></Link>
        </div>
      </section>
    </section>
      <FounderIntroduction eyebrow="THE FOUNDER" />
      <section className="services-intro section-pad">
        <div className="section-marker"><span>01</span> / THE SCOPE</div>
        <div><p className="eyebrow">FROM AN IDEA TO A BUILT SPACE</p><h2>Different projects.<br /><em>One considered approach.</em></h2><p>Every project has its own requirements. Explore the services below, then tell us what you are planning so we can discuss the right next step.</p></div>
        <section className="section-pad" aria-labelledby="hyderabad-guides-heading">
        <div className="section-marker"><span>04</span> / HYDERABAD SERVICE GUIDES</div>
        <h2 id="hyderabad-guides-heading">Explore dedicated<br /><em>Hyderabad construction guides.</em></h2>
        <div className="faq-related-links">
          <Link to="/house-construction-in-hyderabad"><span>01</span>House Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/villa-construction-in-hyderabad"><span>02</span>Villa Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/commercial-building-construction-in-hyderabad"><span>03</span>Commercial Building Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/home-renovation-in-hyderabad"><span>04</span>Home Renovation in Hyderabad <ArrowIcon /></Link>
        </div>
      </section>
    </section>
      <section className="service-catalog service-catalog-horizontal" aria-label="Scope of services">
        <ServiceGroup range="01—03" title="Building" summary="Homes, villas and commercial projects." items={services.slice(0, 3)} />
        <ServiceGroup range="04—06" title="Renewal & engineering" summary="Existing spaces, civil and structural scope." items={services.slice(3, 6)} />
        <ServiceGroup range="07—09" title="Design & institutional" summary="Planning, interiors and institutional requirements." items={services.slice(6)} />
        <div className="service-catalog-cta">
          <div><p className="eyebrow eyebrow-light">A PROJECT-SPECIFIC CONVERSATION</p><p>Share what you are planning through the guided enquiry.</p></div>
          <GuidedEnquiryTrigger className="button button-light">Start a project enquiry <ArrowIcon /></GuidedEnquiryTrigger>
        </div>
        <section className="section-pad" aria-labelledby="hyderabad-guides-heading">
        <div className="section-marker"><span>04</span> / HYDERABAD SERVICE GUIDES</div>
        <h2 id="hyderabad-guides-heading">Explore dedicated<br /><em>Hyderabad construction guides.</em></h2>
        <div className="faq-related-links">
          <Link to="/house-construction-in-hyderabad"><span>01</span>House Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/villa-construction-in-hyderabad"><span>02</span>Villa Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/commercial-building-construction-in-hyderabad"><span>03</span>Commercial Building Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/home-renovation-in-hyderabad"><span>04</span>Home Renovation in Hyderabad <ArrowIcon /></Link>
        </div>
      </section>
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
      <section className="section-pad" aria-labelledby="hyderabad-guides-heading">
        <div className="section-marker"><span>04</span> / HYDERABAD SERVICE GUIDES</div>
        <h2 id="hyderabad-guides-heading">Explore dedicated<br /><em>Hyderabad construction guides.</em></h2>
        <div className="faq-related-links">
          <Link to="/house-construction-in-hyderabad"><span>01</span>House Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/villa-construction-in-hyderabad"><span>02</span>Villa Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/commercial-building-construction-in-hyderabad"><span>03</span>Commercial Building Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/home-renovation-in-hyderabad"><span>04</span>Home Renovation in Hyderabad <ArrowIcon /></Link>
        </div>
      </section>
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
