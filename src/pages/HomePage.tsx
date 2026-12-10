import { useEffect, useState } from 'react'
import { Link } from '../router'
import { services, projects } from '../data'
import { faqs } from '../data/faqs'
import { ArrowIcon, PageShell } from '../components/SiteLayout'

const approachSteps = [
  {
    number: '01',
    title: 'Understand the brief',
    copy: 'Clarify the intended use, priorities and site context before shaping the next decisions.',
  },
  {
    number: '02',
    title: 'Plan with intention',
    copy: 'Develop the architectural brief and coordinate design input around the project requirements.',
  },
  {
    number: '03',
    title: 'Coordinate the work',
    copy: 'Bring architectural, structural and building-services information into the wider project scope.',
  },
  {
    number: '04',
    title: 'Prepare for delivery',
    copy: 'Consider materials, approvals, procurement and sequencing with the responsible professionals.',
  },
  {
    number: '05',
    title: 'Build and review',
    copy: 'Carry agreed decisions into execution and review completed work against the agreed scope.',
  },
]

const guideTopics = [
  ['01', 'Plot and built-up area'],
  ['02', 'Architectural design'],
  ['03', 'Construction stages'],
  ['04', 'Materials and budget preparation'],
  ['05', 'Common construction mistakes'],
]

const faqPreviewQuestions = new Set([
  'How much does it cost to build a home?',
  'What should I decide before starting a floor plan?',
  'What happens after I request a site visit?',
])

const faqPreview = faqs.filter((item) => faqPreviewQuestions.has(item.question))

export function HomePage() {
  const [motionAllowed, setMotionAllowed] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const narrowScreen = window.matchMedia('(max-width: 760px)')
    const dataSaver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    let motionTimer = 0
    const updatePreference = () => {
      window.clearTimeout(motionTimer)
      const canPlayMotion = !reducedMotion.matches && !narrowScreen.matches && !dataSaver
      if (!canPlayMotion) {
        setMotionAllowed(false)
        return
      }
      motionTimer = window.setTimeout(() => setMotionAllowed(true), 1200)
    }
    updatePreference()
    reducedMotion.addEventListener('change', updatePreference)
    narrowScreen.addEventListener('change', updatePreference)
    return () => {
      window.clearTimeout(motionTimer)
      reducedMotion.removeEventListener('change', updatePreference)
      narrowScreen.removeEventListener('change', updatePreference)
    }
  }, [])

  return (
    <PageShell className="home-page">
      <section className={`home-hero${motionAllowed ? ' has-motion' : ''}`} aria-labelledby="home-hero-heading">
        <picture className="hero-visual">
          <source media="(max-width: 760px)" srcSet="/assets/hero-aerial-poster-mobile.jpg" />
          <img
            className="hero-poster"
            src="/assets/hero-aerial-poster-urban.jpg"
            alt="Aerial view of a multistorey construction site. Illustrative footage, not a Sky Rise project."
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        {motionAllowed && (
          <video className="hero-video" muted autoPlay loop playsInline preload="none" poster="/assets/hero-aerial-poster-urban.jpg" aria-hidden="true">
            <source src="/assets/hero-aerial-construction-urban.mp4" type="video/mp4" />
          </video>
        )}
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow eyebrow-light">BUILDERS &amp; DEVELOPERS <span>·</span> HYDERABAD</p>
          <h1 id="home-hero-heading">
            <span className="hero-title-line">Building with precision.</span>
            <span className="hero-title-line">Designed to <em>last.</em></span>
          </h1>
          <div className="hero-description">
            <p>Thoughtfully planned construction, considered design and dependable execution for residential and commercial spaces.</p>
            <div className="hero-actions">
              <Link className="button button-light" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>
              <Link className="hero-secondary" to="/services">Explore our services <ArrowIcon /></Link>
            </div>
          </div>
        </div>
        <p className="hero-image-note">Illustrative aerial footage · Not a Sky Rise project</p>
        <a className="hero-credit" href="https://www.pexels.com/video/drone-footage-of-multistory-buildings-under-construction-14054971/" target="_blank" rel="noreferrer">Footage: utopia 36 / Pexels</a>
        <a className="hero-scroll" href="#home-introduction"><span>Scroll to discover</span><span aria-hidden="true">↓</span></a>
      </section>

      <section className="home-intro section-pad" id="home-introduction" aria-labelledby="home-intro-heading">
        <div className="home-intro-marker">
          <p className="section-marker"><span>01</span> / A BUILDING PARTNER</p>
          <p className="home-intro-index">Hyderabad<br />Telangana, India</p>
        </div>
        <div className="home-intro-copy">
          <p className="eyebrow">A THOUGHTFUL BUILDING PARTNER</p>
          <h2 id="home-intro-heading">Building spaces<br />with <em>purpose.</em></h2>
          <div className="home-intro-detail">
            <p className="home-intro-lead">A good build begins with understanding what matters to you, your project and the place it will become.</p>
            <div>
              <p>The Sky Rise Constructions brings planning, design coordination and construction together for residential, villa and commercial projects in Hyderabad.</p>
              <Link className="underlined-link" to="/about">Discover our approach <ArrowIcon /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="home-services section-pad" id="home-services" aria-labelledby="home-services-heading">
        <div className="home-services-intro">
          <p className="eyebrow eyebrow-light">02 / OUR EXPERTISE</p>
          <h2 id="home-services-heading">Work shaped<br />around <em>your brief.</em></h2>
          <p>From a new family home to the careful renewal of an existing space, explore the services we offer.</p>
          <Link className="button button-outline-light" to="/services">View all services <ArrowIcon /></Link>
        </div>
        <nav className="home-service-list" aria-label="Construction services">
          {services.map((service) => (
            <Link className="home-service-row" key={service.number} to={`/services?focus=${encodeURIComponent(service.title)}`}>
              <span>{service.number}</span>
              <span className="home-service-copy"><strong>{service.title}</strong><small>{service.description}</small></span>
              <ArrowIcon />
            </Link>
          ))}
        </nav>
      </section>

      <section className="home-founder section-pad" aria-labelledby="founder-heading">
        <figure className="founder-portrait">
          <img src="/assets/founder-portrait-optimized.jpg" alt="Portrait of the founder of The Sky Rise Constructions" width="1200" height="1600" loading="lazy" decoding="async" />
          <figcaption>Founder · The Sky Rise Constructions</figcaption>
        </figure>
        <div className="founder-copy">
          <p className="eyebrow">03 / A PERSONAL INTRODUCTION</p>
          <h2 id="founder-heading">A considered<br /><em>approach to building.</em></h2>
          <p className="founder-copy-text">Thoughtful construction begins by understanding the people, place and priorities behind every project.</p>
          <p className="founder-copy-note">A conversation with the founder is a good place to begin shaping your project brief.</p>
          <Link className="underlined-link" to="/about">Meet the company <ArrowIcon /></Link>
        </div>
      </section>

      <section className="home-projects section-pad" aria-labelledby="home-projects-heading">
        <div className="home-projects-header">
          <p className="eyebrow">04 / SELECTED WORK</p>
          <p className="section-marker">A PORTFOLIO, WITH INTEGRITY</p>
        </div>
        <div className="home-projects-body">
          <div className="home-projects-title">
            <h2 id="home-projects-heading">Built work<br />deserves the<br /><em>right story.</em></h2>
          </div>
          {projects.length > 0 ? (
            <div className="home-project-grid">
              {projects.slice(0, 3).map((project) => {
                const image = project.images?.[0]
                return (
                  <Link className="home-project-item" key={project.slug} to={`/projects/${project.slug}`}>
                    {image && <img src={image.src} alt={image.alt} loading="lazy" />}
                    {(project.category || project.location) && <span className="home-project-meta">{[project.category, project.location].filter(Boolean).join(' · ')}</span>}
                    <h3>{project.title}</h3>
                    <ArrowIcon />
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="home-portfolio-note">
              <span className="portfolio-rule" />
              <p>We share completed work only when its details and photography are confirmed. The portfolio is being prepared; no illustrative imagery is presented as a Sky Rise project.</p>
              <div className="home-project-links">
                <Link className="underlined-link" to="/projects">Visit the projects page <ArrowIcon /></Link>
                <Link className="underlined-link" to="/contact#site-visit">Discuss your project <ArrowIcon /></Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="home-approach section-pad" aria-labelledby="home-approach-heading">
        <div className="home-approach-intro">
          <div>
            <p className="eyebrow">05 / OUR WORKING APPROACH</p>
            <h2 id="home-approach-heading">Clarity at<br />every <em>stage.</em></h2>
          </div>
          <div className="home-approach-summary">
            <p>A considered framework, shaped around each project’s scope—not a fixed promise.</p>
            <Link className="underlined-link" to="/about">How we work <ArrowIcon /></Link>
          </div>
        </div>
        <ol className="home-approach-list">
          {approachSteps.map((step) => (
            <li key={step.number}>
              <span className="home-approach-number">{step.number}</span>
              <div><h3>{step.title}</h3><p>{step.copy}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-guide section-pad" aria-labelledby="home-guide-heading">
        <div className="home-guide-intro">
          <div className="home-guide-copy">
            <p className="eyebrow">06 / THE HOMEOWNER’S FIELD GUIDE</p>
            <h2 id="home-guide-heading">Plan with clarity.<br /><em>Build with confidence.</em></h2>
          </div>
          <div className="home-guide-summary">
            <p>A practical introduction to the connected decisions that shape a home build—from understanding your plot to preparing for handover.</p>
            <Link className="button button-dark" to="/construction-guide">Explore the planning guide <ArrowIcon /></Link>
          </div>
        </div>
        <div className="home-guide-index" aria-label="Topics in the construction planning guide">
          <p className="section-marker">A FEW PLACES TO BEGIN</p>
          {guideTopics.map(([number, topic]) => (
            <Link key={number} to="/construction-guide">
              <span>{number}</span><strong>{topic}</strong><ArrowIcon />
            </Link>
          ))}
        </div>
      </section>

      <section className="home-faq section-pad" aria-labelledby="home-faq-heading">
        <div className="home-faq-heading">
          <p className="eyebrow eyebrow-light">07 / QUESTIONS BEFORE YOU BUILD</p>
          <h2 id="home-faq-heading">A good plan<br />starts with <em>questions.</em></h2>
          <p>Clear answers can help you prepare the next conversation. These are general pointers; confirm project-specific matters with qualified professionals.</p>
          <Link className="underlined-link light-link" to="/faqs">Browse all construction FAQs <ArrowIcon /></Link>
        </div>
        <div className="home-faq-list">
          {faqPreview.map((item, index) => (
            <details key={item.question} className="home-faq-item" open={index === 0}>
              <summary><span>{String(index + 1).padStart(2, '0')}</span><strong>{item.question}</strong><span className="home-faq-mark" aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="home-enquiry section-pad" aria-labelledby="home-enquiry-heading">
        <div>
          <p className="eyebrow">08 / START WITH YOUR REQUIREMENT</p>
          <h2 id="home-enquiry-heading">What are you<br /><em>planning to build?</em></h2>
        </div>
        <div className="home-enquiry-action">
          <p>The project enquiry begins with what you need—then helps you share the details that matter. Your answers stay in the page while you complete the form, then open as a WhatsApp draft for you to review.</p>
          <Link className="button button-dark" to="/contact#site-visit">Start your project enquiry <ArrowIcon /></Link>
        </div>
      </section>

      <section className="home-final" aria-labelledby="home-final-heading">
        <figure className="home-final-image">
          <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80" alt="Illustrative contemporary interior with natural light; not a Sky Rise project" loading="lazy" />
          <figcaption>Illustrative architectural photography · Not a Sky Rise project</figcaption>
        </figure>
        <div className="home-final-copy">
          <p className="eyebrow eyebrow-light">THE SKY RISE CONSTRUCTIONS · HYDERABAD</p>
          <h2 id="home-final-heading">Your next project<br />starts with a <em>conversation.</em></h2>
          <p>Tell us what you have in mind. We’ll help you take the next step.</p>
          <Link className="button button-light" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>
        </div>
      </section>
    </PageShell>
  )
}
