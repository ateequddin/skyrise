import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useRouter } from '../router'
import { services } from '../data'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
]

const officeAddress = 'Pillar no 209, MQ SPLENDOR, Unit no: 305, 3rd Floor, Rajendra Nagar Road, Upperpally, Hyderabad, Telangana 500048, India.'
const directionsUrl = 'https://www.google.com/maps/search/?api=1&query=Pillar+no+209%2C+MQ+SPLENDOR%2C+Unit+no+305%2C+3rd+Floor%2C+Rajendra+Nagar+Road%2C+Upperpally%2C+Hyderabad%2C+Telangana+500048'

export function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M5 19 19 5M8 5h11v11" />
    </svg>
  )
}

export function Header() {
  const { pathname } = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [headerScrolled, setHeaderScrolled] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const resourcesButtonRef = useRef<HTMLButtonElement>(null)
  const activePath = pathname.split('?')[0].replace(/\/+$/, '') || '/'
  const isHome = activePath === '/'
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

  useEffect(() => {
    if (!isHome) {
      setHeaderScrolled(false)
      return
    }

    const updateHeader = () => setHeaderScrolled(window.scrollY > 24)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [isHome])

  return (
    <header className={`site-header${isHome ? ' site-header-home' : ''}${isHome && headerScrolled ? ' is-scrolled' : ''}`}>
      <Link to="/" className="brand-link" aria-label="The Sky Rise Constructions home" onClick={closeMenu}>
        <img src="/assets/skyrise-logo-header.png" alt="The Sky Rise Constructions logo" width="640" height="427" />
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
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main site-container">
        <div className="footer-identity">
          <div className="footer-logo-plate">
            <img src="/assets/skyrise-logo-refined.jpg" alt="The Sky Rise Constructions — Builders & Developers" width="384" height="384" loading="lazy" decoding="async" />
          </div>
          <p className="footer-brand-name">The Sky Rise Constructions</p>
          <p className="footer-descriptor">Builders &amp; Developers</p>
          <p className="footer-introduction">Thoughtful construction. A considered process, from the ground up.</p>
        </div>
        <nav className="footer-column" aria-label="Footer navigation">
          <p className="eyebrow eyebrow-light">Explore</p>
          {navigation.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
          <Link to="/construction-guide">Resources</Link>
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
          <a href="tel:+919121259407">+91 91212 59407</a>
          <a href="https://wa.me/919121259407" target="_blank" rel="noreferrer">WhatsApp enquiry <ArrowIcon /></a>
          <address>{officeAddress}</address>
          <a href={directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowIcon /></a>
        </div>
      </div>
      <div className="footer-bottom site-container">
        <span>© {new Date().getFullYear()} The Sky Rise Constructions</span>
        <span>Hyderabad, Telangana, India</span>
        <a href="#main-content">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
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
