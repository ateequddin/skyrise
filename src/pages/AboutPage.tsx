import { Link } from '../router'
import { FounderIntroduction } from '../components/FounderIntroduction'
import { ArrowIcon, PageShell } from '../components/SiteLayout'
import seo from '../data/seo.json'

export function AboutPage() {
  return (
    <PageShell className="about-page">
      <FounderIntroduction
        description={seo.profile.founder.biography}
        eyebrow="01 / A PERSONAL INTRODUCTION"
        headingLevel="h1"
        showFullProfile
      />
      <section className="about-company-profile section-pad" aria-labelledby="about-company-heading">
        <div>
          <p className="eyebrow">THE COMPANY</p>
          <h2 id="about-company-heading">Construction with<br /><em>purpose.</em></h2>
        </div>
        <div className="about-company-profile-copy">
          <p>{seo.profile.introduction}</p>
          <dl className="about-company-facts">
            <div><dt>Established</dt><dd>{seo.profile.established}</dd></div>
            <div><dt>Based in</dt><dd>{seo.profile.location}</dd></div>
          </dl>
          <p className="about-company-motto">{seo.profile.motto}</p>
        </div>
      </section>
      <section className="about-purpose-grid" aria-label="Our mission and vision">
        <article className="about-purpose-card">
          <figure>
            <img src="https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Residential.png" alt="Illustrative residential architecture reference for building with purpose" loading="lazy" decoding="async" />
            <figcaption>Illustrative architectural photography · Not a Sky Rise project</figcaption>
          </figure>
          <div>
            <p className="eyebrow">01 / OUR MISSION</p>
            <h2>Build with<br /><em>purpose.</em></h2>
            <p>Understand each brief and bring planning, coordination and construction into a considered response to its needs.</p>
          </div>
        </article>
        <article className="about-purpose-card about-purpose-card-reverse">
          <figure>
            <img src="https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/WhatsApp%20Image%202026-12-11%20at%206.00.33%20PM.jpeg" alt="Illustrative architectural reference for the Sky Rise vision" loading="lazy" decoding="async" />
            <figcaption>Illustrative architectural photography · Not a Sky Rise project</figcaption>
          </figure>
          <div>
            <p className="eyebrow">02 / OUR VISION</p>
            <h2>Create spaces<br />for <em>living.</em></h2>
            <p>Contribute to places shaped by the people who use them, through thoughtful decisions from the first conversation onward.</p>
          </div>
        </article>
      </section>
      <section className="about-method section-pad">
        <div className="section-marker about-method-marker"><span>02</span> / HOW WE WORK</div>
        <figure className="about-method-image">
          <img
            src="https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/WhatsApp%20Image%202026-12-11%20at%205.58.31%20PM.jpeg"
            alt="Illustrative architectural reference accompanying the construction process"
            loading="lazy"
            decoding="async"
          />
          <figcaption>Illustrative architectural photography · Not a Sky Rise project</figcaption>
        </figure>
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
          <p>Our focus includes residential and independent-house construction, villas, commercial projects, civil engineering, structural works, project management and site supervision. Scope is shaped around each project's needs.</p>
          <Link className="underlined-link" to="/services">Explore all services <ArrowIcon /></Link>
        </div>
        <div className="about-capability-list">
          <article>
            <span>01</span><h3>Homes &amp; commercial spaces</h3><p>Residential house, villa and commercial construction, shaped around the brief and site.</p>
            <figure className="about-capability-image"><img src="https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Commercial.png" alt="Illustrative commercial construction reference" loading="lazy" decoding="async" /><figcaption>Illustrative reference · Not a Sky Rise project</figcaption></figure>
          </article>
          <article>
            <span>02</span><h3>Engineering &amp; delivery</h3><p>Civil engineering, structural works, construction project management and site supervision with attention to the agreed scope and quality of execution.</p>
            <figure className="about-capability-image"><img src="https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Residential.png" alt="Illustrative residential construction reference" loading="lazy" decoding="async" /><figcaption>Illustrative reference · Not a Sky Rise project</figcaption></figure>
          </article>
          <article>
            <span>03</span><h3>Planning &amp; interiors</h3><p>Modern construction techniques, architectural planning, functional design coordination and interior works.</p>
            <figure className="about-capability-image"><img src="https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Interior%20Design.png" alt="Illustrative interior design reference" loading="lazy" decoding="async" /><figcaption>Illustrative reference · Not a Sky Rise project</figcaption></figure>
          </article>
        </div>
      </section>
      <section className="about-values">
        <p className="eyebrow eyebrow-light">04 / WHAT GUIDES OUR WORK</p>
        <div className="values-grid"><p>Thoughtful<br /><em>planning.</em></p><p>Clear<br /><em>communication.</em></p><p>Purposeful<br /><em>execution.</em></p></div>
      </section>
    </PageShell>
  )
}
