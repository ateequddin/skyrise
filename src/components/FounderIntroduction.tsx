import { GuidedEnquiryTrigger } from './GuidedEnquiry'
import { ArrowIcon } from './SiteLayout'
import seo from '../data/seo.json'

type FounderIntroductionProps = {
  eyebrow: string
  title?: string
  name?: string
  description?: string
  ctaLabel?: string
  onEnquiryClick?: () => void
  headingLevel?: 'h1' | 'h2'
  showFullProfile?: boolean
}

export function FounderIntroduction({
  eyebrow,
  title = 'A conversation with the founder.',
  name = seo.profile.founder.name,
  description = seo.profile.founder.shortBio,
  ctaLabel = 'Request a site visit',
  onEnquiryClick,
  headingLevel = 'h2',
  showFullProfile = false,
}: FounderIntroductionProps) {
  const Heading = headingLevel

  return (
    <section className="founder-introduction section-pad" aria-labelledby="founder-introduction-heading">
      <figure className="founder-introduction-portrait">
        <img
          src={seo.profile.founder.image}
          alt={`${name}, founder of ${seo.name}`}
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div className="founder-introduction-copy">
        <p className="eyebrow">{eyebrow}</p>
        <Heading className="founder-introduction-heading" id="founder-introduction-heading">{title}</Heading>
        <div className="founder-introduction-details">
          <div>
            <p className="founder-introduction-name">{name}</p>
            <p className="founder-introduction-role">{seo.profile.founder.role}</p>
          </div>
          <p className="founder-introduction-description">{description}</p>
        </div>
        {showFullProfile && (
          <div className="founder-introduction-profile">
            <h3>Areas of focus</h3>
            <ul>{seo.profile.founder.focusAreas.map((area) => <li key={area}>{area}</li>)}</ul>
            <p><strong>Vision.</strong> {seo.profile.founder.vision}</p>
            <p className="founder-introduction-motto">{seo.profile.motto}</p>
          </div>
        )}
        {onEnquiryClick ? (
          <button className="button button-dark" onClick={onEnquiryClick} type="button">{ctaLabel} <ArrowIcon /></button>
        ) : (
          <GuidedEnquiryTrigger className="button button-dark">{ctaLabel} <ArrowIcon /></GuidedEnquiryTrigger>
        )}
      </div>
    </section>
  )
}
