import { useEffect, useState } from 'react'
import { ArrowIcon } from './SiteLayout'
import seo from '../data/seo.json'

const slides = [
  {
    src: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Modern%20Multi-Level%20Home%20Facade.png',
    alt: 'Illustrative modern multi-level home facade; not a verified Sky Rise project',
  },
  {
    src: 'https://buildx.homes/house-construction-hyderabad/img/Images-06%20(2).webp',
    alt: 'Illustrative residential architecture; not a verified Sky Rise project',
  },
  {
    src: 'https://buildx.homes/house-construction-hyderabad/img/Images-12%20(1).webp',
    alt: 'Illustrative residential architecture; not a verified Sky Rise project',
  },
]

const fallbackImage = '/assets/hero-aerial-poster-urban.jpg'

export function ArchitecturalCarousel({ onEnquiryClick }: { onEnquiryClick: () => void }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [pageVisible, setPageVisible] = useState(() => !document.hidden)
  const [isPaused, setIsPaused] = useState(false)
  const [failedSlides, setFailedSlides] = useState<Set<number>>(() => new Set())
  const [unavailableSlides, setUnavailableSlides] = useState<Set<number>>(() => new Set())

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotionPreference = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches)
    const updateVisibility = () => setPageVisible(!document.hidden)

    motionPreference.addEventListener('change', updateMotionPreference)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      motionPreference.removeEventListener('change', updateMotionPreference)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])

  useEffect(() => {
    if (prefersReducedMotion || !pageVisible || isPaused) return
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [activeIndex, isPaused, pageVisible, prefersReducedMotion])

  return (
    <section
      aria-labelledby="architecture-carousel-heading"
      className="architecture-carousel"
      onFocusCapture={() => setIsPaused(true)}
      onPointerDownCapture={() => setIsPaused(true)}
      onPointerEnter={() => setIsPaused(true)}
    >
      <div className="architecture-carousel-copy">
        <p className="eyebrow">RESIDENTIAL &amp; COMMERCIAL CONSTRUCTION</p>
        <h2 id="architecture-carousel-heading">House Construction in Hyderabad: Building Homes, Villas &amp; Commercial Spaces</h2>
        <p>Planning to build a house in Hyderabad? {seo.name} works with homeowners and landowners on residential house construction, independent homes, villas and commercial building projects. Our services also include renovation and remodelling, architectural planning and design, civil engineering, structural work and interior works. We take time to understand each project's location, requirements and scope before discussing the next steps. Whether you're planning a new home or developing a commercial property, speak with our team about your construction requirements in Hyderabad and Telangana.</p>
        <button className="button button-dark" onClick={onEnquiryClick} type="button">DISCUSS YOUR REQUIREMENTS <ArrowIcon /></button>
      </div>
      <figure className="architecture-carousel-figure">
        <div aria-live="off" className="architecture-carousel-frame">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex
            const hasFailed = failedSlides.has(index)
            const isUnavailable = unavailableSlides.has(index)

            return (
              <div
                aria-hidden={!isActive}
                className={`architecture-carousel-slide${isActive ? ' is-active' : ''}`}
                key={slide.src}
              >
                {isUnavailable ? (
                  <div className="architecture-carousel-unavailable" role="img" aria-label="Architectural image temporarily unavailable">
                    Image temporarily unavailable
                  </div>
                ) : (
                  <img
                    alt={hasFailed ? 'Illustrative aerial construction view; not a verified Sky Rise project' : slide.alt}
                    decoding="async"
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    loading="eager"
                    onError={() => {
                      if (hasFailed) {
                        setUnavailableSlides((current) => new Set(current).add(index))
                      } else {
                        setFailedSlides((current) => new Set(current).add(index))
                      }
                    }}
                    src={hasFailed ? fallbackImage : slide.src}
                  />
                )}
              </div>
            )
          })}
        </div>
        <figcaption className="architecture-carousel-caption">Illustrative architectural photography · Not verified Sky Rise projects</figcaption>
        <div aria-label="Architectural image controls" className="architecture-carousel-controls" role="group">
          <button aria-label="Show previous architectural image" onClick={() => { setIsPaused(true); setActiveIndex((current) => (current + slides.length - 1) % slides.length) }} type="button">PREVIOUS</button>
          <button
            aria-label={prefersReducedMotion ? 'Automatic rotation disabled by reduced motion preference' : isPaused ? 'Resume automatic image rotation' : 'Pause automatic image rotation'}
            aria-pressed={isPaused}
            disabled={prefersReducedMotion}
            onClick={() => setIsPaused((paused) => !paused)}
            type="button"
          >
            {prefersReducedMotion ? 'REDUCED MOTION' : isPaused ? 'RESUME' : 'PAUSE'}
          </button>
          <button aria-label="Show next architectural image" onClick={() => { setIsPaused(true); setActiveIndex((current) => (current + 1) % slides.length) }} type="button">NEXT</button>
        </div>
      </figure>
    </section>
  )
}
