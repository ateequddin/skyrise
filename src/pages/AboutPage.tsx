import { Link } from '../router'
import { ArrowIcon, PageIntro, PageShell } from '../components/SiteLayout'

export function AboutPage() {
  return (
    <PageShell className="about-page">
      <PageIntro
        index="01"
        label="ABOUT US"
        title={<>A better build<br /><em>begins with clarity.</em></>}
        description="The Sky Rise Constructions is a construction and development partner in Hyderabad, bringing planning, design coordination and execution into one considered process."
        image="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85"
        imageAlt="Illustrative contemporary home architecture"
        imageCaption="Illustrative architectural photography · Not a Sky Rise project"
        action={<Link className="button button-dark" to="/services">Explore our services <ArrowIcon /></Link>}
      />
      <section className="about-statement section-pad">
        <div className="section-marker"><span>01</span> / OUR PHILOSOPHY</div>
        <div className="about-statement-copy">
          <p className="eyebrow">PURPOSE BEFORE PROCESS</p>
          <h2>Listen closely.<br />Plan deliberately.<br /><em>Build with care.</em></h2>
          <p>Construction is a series of connected decisions. We value a clear brief, considered planning and communication that keeps the work focused on what the project needs.</p>
        </div>
      </section>
      <section className="about-image-band">
        <img src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=2000&q=85" alt="Illustrative modern architectural facade" loading="lazy" />
        <p>Architectural imagery for mood and material reference · Not a company project</p>
      </section>
      <section className="about-method section-pad">
        <div className="section-marker"><span>02</span> / HOW WE WORK</div>
        <div className="method-rows">
          <article><span>01</span><div><h3>Understand the brief</h3><p>We start with your requirements, intended use, site context and priorities. A well-understood brief gives the project a more useful direction.</p></div></article>
          <article><span>02</span><div><h3>Plan with intention</h3><p>Planning and design coordination help connect the initial idea with the decisions that shape a build. We keep the process centred on your project’s needs.</p></div></article>
          <article><span>03</span><div><h3>Coordinate the work</h3><p>Engineering and execution call for clear coordination. We work to keep the project scope and construction activity aligned.</p></div></article>
          <article><span>04</span><div><h3>Complete with care</h3><p>As work moves toward completion, attention to the agreed scope and the quality of the finished space remains central to the process.</p></div></article>
        </div>
      </section>
      <section className="about-capabilities section-pad">
        <div className="about-capabilities-intro">
          <p className="eyebrow">03 / OUR CAPABILITIES</p>
          <h2>Connected from idea<br />to <em>built space.</em></h2>
          <p>Our services span construction, engineering and design coordination. The right scope depends on the requirements of each project.</p>
          <Link className="underlined-link" to="/services">Explore all services <ArrowIcon /></Link>
        </div>
        <div className="about-capability-list">
          <article><span>01</span><h3>Homes &amp; commercial spaces</h3><p>Residential house, villa and commercial construction, shaped around the brief and site.</p></article>
          <article><span>02</span><h3>Renewal &amp; engineering</h3><p>Renovation, civil engineering and structural work considered within the wider project scope.</p></article>
          <article><span>03</span><h3>Planning &amp; interiors</h3><p>Architectural planning, design coordination and interior works for purposeful spaces.</p></article>
        </div>
      </section>
      <section className="about-founder section-pad" aria-labelledby="about-founder-heading">
        <figure className="about-founder-portrait">
          <img src="/assets/founder-portrait-optimized.jpg" alt="Founder of The Sky Rise Constructions" width="1200" height="1600" loading="lazy" decoding="async" />
          <figcaption>Founder · The Sky Rise Constructions</figcaption>
        </figure>
        <div className="about-founder-copy">
          <p className="eyebrow">04 / A PERSONAL INTRODUCTION</p>
          <h2 id="about-founder-heading">A conversation<br />with the <em>founder.</em></h2>
          <p>A conversation with the founder is a good place to begin shaping your project brief. We keep the focus on your requirements, site and next steps.</p>
          <Link className="button button-dark" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>
        </div>
      </section>
      <section className="about-values">
        <p className="eyebrow eyebrow-light">05 / WHAT GUIDES OUR WORK</p>
        <div className="values-grid"><p>Thoughtful<br /><em>planning.</em></p><p>Clear<br /><em>communication.</em></p><p>Purposeful<br /><em>execution.</em></p></div>
      </section>
      <section className="inner-cta">
        <div><p className="eyebrow">A GOOD PLACE TO START</p><h2>Tell us what<br /><em>you have in mind.</em></h2></div>
        <Link className="button button-dark" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>
      </section>
    </PageShell>
  )
}
