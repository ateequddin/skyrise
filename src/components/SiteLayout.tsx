import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useRouter } from '../router'
import { services } from '../data'
import seo from '../data/seo.json'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
]

const officeAddress = 'Pillar no 209, MQ SPLENDOR, Unit no: 305, 3rd Floor, Rajendra Nagar Rd, Upperpally, Hyderabad, Telangana 500048, India.'
const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeAddress)}`
const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(officeAddress)}&output=embed`
const telephoneHref = `tel:${seo.telephone.replace(/[^\d+]/g, '')}`
const whatsappHref = `https://wa.me/${seo.telephone.replace(/\D/g, '')}`

export function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M5 19 19 5M8 5h11v11" />
    </svg>
  )
}

export function InformationStrip() {
  return (
    <aside aria-label="Business contact information" className="site-information-strip">
      <div className="site-information-strip-inner">
        <div className="site-information-item">
          <span>PHONE</span>
          <a href={telephoneHref}>{seo.telephone}</a>
        </div>
        <div className="site-information-item">
          <span>BUSINESS HOURS</span>
          <p>Contact us for business hours</p>
        </div>
        <div className="site-information-item">
          <span>LOCATION</span>
          <p>Upperpally, Hyderabad — 500048</p>
        </div>
      </div>
    </aside>
  )
}

export function Header() {
  const { pathname } = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const resourcesButtonRef = useRef<HTMLButtonElement>(null)
  const activePath = pathname.split('?')[0].replace(/\/+$/, '') || '/'
  const isActive = (to: string) => activePath === to || (to === '/projects' && activePath.startsWith('/projects/'))
  const isResourcesActive = ['/construction-guide', '/faqs', '/construction-cost-estimator', '/home-configurator'].includes(activePath)
  const closeMenu = () => {
    setMenuOpen(false)
    if (menuOpen) menuButtonRef.current?.focus()
  }

  useEffect(() => {
    setMenuOpen(false)
    setResourcesOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen && !resourcesOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (menuOpen) {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
      if (resourcesOpen) {
        setResourcesOpen(false)
        if (!menuOpen) resourcesButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen, resourcesOpen])

  return (
    <header className="site-header">
      <div className="site-header-inner">
      <Link to="/" className="brand-link" aria-label={`${seo.name} home`} onClick={closeMenu}>
        <img
          src="https://raw.githubusercontent.com/ateequddin/skyrise/refs/heads/main/public/assets/skyrise-logo-transparent.png"
          alt={`${seo.name} logo`}
          decoding="async"
          fetchPriority="high"
        />
        <span className="brand-name">{seo.name.toUpperCase()}</span>
      </Link>
      <button
        ref={menuButtonRef}
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? (
          <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        ) : (
          <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
        )}
      </button>
      <nav id="primary-navigation" className={`primary-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <div className="nav-pages">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={isActive(item.to) ? 'nav-link is-active' : 'nav-link'}
              aria-current={isActive(item.to) ? 'page' : undefined}
              onClick={closeMenu}
            >
              {item.label}
            </Link>
          ))}
          <div className={`resources-menu${resourcesOpen ? ' is-open' : ''}`}>
            <button
              ref={resourcesButtonRef}
              id="resources-toggle"
              aria-controls="resources-dropdown"
              aria-expanded={resourcesOpen}
              aria-current={isResourcesActive ? 'page' : undefined}
              className={`nav-link resources-toggle${isResourcesActive ? ' is-active' : ''}`}
              onClick={() => setResourcesOpen((open) => !open)}
              type="button"
            >
              Resources <span aria-hidden="true">⌄</span>
            </button>
            <div className="resources-dropdown" id="resources-dropdown" aria-labelledby="resources-toggle">
              <Link to="/construction-guide" onClick={closeMenu}>Construction Guide</Link>
              <Link to="/faqs" onClick={closeMenu}>FAQs</Link>
              <Link to="/construction-cost-estimator" onClick={closeMenu}>Cost Estimator</Link>
              <Link to="/home-configurator" onClick={closeMenu}>Home Configurator</Link>
            </div>
          </div>
        </div>
        <Link className="button button-dark nav-visit" to="/contact#site-visit" onClick={closeMenu}>
          Request a Site Visit <ArrowIcon />
        </Link>
      </nav>
      </div>
    </header>
  )
}

export function Footer({ showCta = true }: { showCta?: boolean }) {
  return (
    <>
      <section className="footer-office-band" aria-labelledby="footer-office-heading">
        <div className="footer-office site-container">
          <div className="footer-office-copy">
            <h2 className="footer-office-heading eyebrow eyebrow-light" id="footer-office-heading">FIND OUR OFFICE</h2>
            <address>{officeAddress}</address>
            <a href={directionsUrl} target="_blank" rel="noreferrer">GET DIRECTIONS <ArrowIcon /></a>
          </div>
          <iframe
            className="footer-office-map"
            src={mapEmbedUrl}
            title={`Google Maps location for ${seo.name} office in Upperpally, Hyderabad`}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
      <footer className="site-footer">
        {showCta && (
          <section className="footer-cta" aria-labelledby="footer-cta-heading">
            <img
              className="footer-cta-image"
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2400&q=85"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div className="footer-cta-shade" />
            <div className="footer-cta-copy">
              <p className="eyebrow eyebrow-light">{seo.name.toUpperCase()} <span>·</span> HYDERABAD</p>
              <h2 id="footer-cta-heading">Ready to start your<br />next <em>project?</em></h2>
              <p>Tell us what you have in mind. We’ll begin with your requirements and a conversation about the site.</p>
              <Link className="button button-light" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>
            </div>
            <p className="footer-cta-caption">Illustrative architectural photography · Not a Sky Rise project</p>
          </section>
        )}
        <div className="footer-information">
          <div className="footer-main site-container">
            <div className="footer-identity">
              <div className="footer-logo-plate">
                <img src="/assets/skyrise-logo-refined.jpg" alt={`${seo.name} — ${seo.descriptor}`} width="384" height="384" loading="lazy" decoding="async" />
              </div>
              <p className="footer-brand-name">{seo.name}</p>
              <p className="footer-descriptor">{seo.descriptor}</p>
              <p className="footer-introduction">{seo.profile.shortIntroduction}</p>
              <p className="footer-motto">{seo.profile.motto}</p>
            </div>
            <nav className="footer-column" aria-label="Footer navigation">
              <p className="eyebrow eyebrow-light">Explore</p>
              {navigation.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
              <Link to="/construction-guide">Planning guide</Link>
              <Link to="/faqs">FAQs</Link>
            </nav>
            <nav className="footer-column footer-services" aria-label="Construction services">
              <p className="eyebrow eyebrow-light">Services</p>
              <div className="footer-service-list">
                {services.map((service) => (
                  <Link key={service.number} to={`/services?focus=${encodeURIComponent(service.title)}`}>{service.title}</Link>
                ))}
              </div>
            </nav>
            <div className="footer-column footer-contact">
              <p className="eyebrow eyebrow-light">Contact</p>
              <a href={telephoneHref}>{seo.telephone}</a>
              <a href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp enquiry <ArrowIcon /></a>
            </div>
          </div>
          <div className="footer-wordmark" aria-hidden="true">SKY RISE</div>
          <div className="footer-bottom site-container">
            <span>© {new Date().getFullYear()} {seo.name}</span>
            <span>{seo.profile.location}</span>
            <a href="#main-content">Back to top <span aria-hidden="true">↑</span></a>
          </div>
        </div>
      </footer>
    </>
  )
}

export function FloatingSocialLinks() {
  const [isObscured, setIsObscured] = useState(false)

  useEffect(() => {
    let frame = 0
    const updateVisibility = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const targets = document.querySelectorAll<HTMLElement>('.enquiry-form, .primary-navigation.is-open, .guided-enquiry-dialog[open], .footer-office-band, .footer-cta, .contact-layout, .home-estimator, .service-catalog-cta, .portfolio-contact')
        const intersectsViewport = Array.from(targets).some((element) => {
          const bounds = element.getBoundingClientRect()
          return bounds.width > 0 && bounds.height > 0 && bounds.top < window.innerHeight && bounds.bottom > 0 && bounds.left < window.innerWidth && bounds.right > 0
        })
        setIsObscured(intersectsViewport)
      })
    }

    const observer = new MutationObserver(updateVisibility)
    observer.observe(document.body, { attributes: true, childList: true, subtree: true, attributeFilter: ['class', 'open'] })
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)
    updateVisibility()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <nav aria-hidden={isObscured} aria-label="Social links" className={`floating-social-links${isObscured ? ' is-obscured' : ''}`}>
      <button aria-label="Instagram profile URL not configured" className="social-link is-unavailable" disabled title="Instagram link not configured" type="button">
        <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="social-icon-dot" cx="17.5" cy="6.8" r="1" /></svg>
      </button>
      <button aria-label="Facebook page URL not configured" className="social-link is-unavailable" disabled title="Facebook link not configured" type="button">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path className="social-facebook-mark" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.3-.1-2.5-.1-2.6 0-4.3 1.6-4.3 4.5V10H7.2v3h2.8v8z" /></svg>
      </button>
      <a aria-label={`Chat with ${seo.name} on WhatsApp`} className="social-link" href={whatsappHref} rel="noreferrer" target="_blank">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z" /><path d="M9 8.2c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.5.7c-.2.2-.2.4 0 .6.4.7 1 1.3 1.8 1.7.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .3-.2 1.2-.7 1.5-.4.3-1 .5-1.7.3-.8-.2-1.9-.6-3.1-1.7-1-.9-1.8-2.1-2-2.9-.2-.8.1-1.5.4-2Z" /></svg>
      </a>
    </nav>
  )
}

export function PageShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`page-shell ${className}`}>{children}</div>
}

export function PageIntro({
  index,
  label,
  title,
  description,
  image,
  imageAlt,
  imageCaption,
  action,
}: {
  index: string
  label: string
  title: ReactNode
  description: string
  image?: string
  imageAlt?: string
  imageCaption?: string
  action?: ReactNode
}) {
  return (
    <section className={`page-intro${image ? ' page-intro-with-image' : ''}`}>
      <div className="page-intro-copy">
        <p className="eyebrow">{index} <span>/</span> {label}</p>
        <h1>{title}</h1>
        <p className="page-intro-description">{description}</p>
        {action && <div className="page-intro-action">{action}</div>}
      </div>
      {image && (
        <figure className="page-intro-image">
          <img src={image} alt={imageAlt ?? ''} fetchPriority="high" decoding="async" />
          {imageCaption && <figcaption>{imageCaption}</figcaption>}
        </figure>
      )}
    </section>
  )
}
