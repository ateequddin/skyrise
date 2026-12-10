import { ArrowIcon, PageIntro, PageShell } from '../components/SiteLayout'
import { EnquiryForm } from '../components/EnquiryForm'
import { Link } from '../router'

const address = 'Pillar no 209, MQ SPLENDOR, Unit no: 305, 3rd Floor, Rajendra Nagar Road, Upperpally, Hyderabad, Telangana 500048, India.'
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

export function ContactPage() {
  return (
    <PageShell className="contact-page">
      <PageIntro
        index="04"
        label="CONTACT"
        title={<>Let’s begin<br /><em>with a conversation.</em></>}
        description="Tell us what you are planning. We’ll help you take the next step, beginning with your requirements and a conversation about the site."
        image="/assets/founder-portrait-optimized.jpg"
        imageAlt="Founder of The Sky Rise Constructions"
        imageCaption="Founder · The Sky Rise Constructions"
        action={<Link className="button button-dark" to="#site-visit">Request a site visit <ArrowIcon /></Link>}
      />
      <section className="contact-layout section-pad" id="site-visit">
        <div className="contact-sidebar">
          <div className="section-marker"><span>01</span> / GET IN TOUCH</div>
          <div className="contact-card">
            <p className="eyebrow">CALL</p><a href="tel:+919121259407">+91 91212 59407</a>
            <p className="eyebrow">WHATSAPP</p><a href="https://wa.me/919121259407" target="_blank" rel="noreferrer">Send a direct WhatsApp message <ArrowIcon /></a>
            <p className="eyebrow">OFFICE</p><address>{address}</address>
            <a className="map-link" href={directions} target="_blank" rel="noreferrer">Get directions <ArrowIcon /></a>
          </div>
          <p className="contact-note">Prefer a direct message? <a href="https://wa.me/919121259407" target="_blank" rel="noreferrer">WhatsApp us <ArrowIcon /></a></p>
        </div>
        <div className="contact-form-panel">
          <p className="eyebrow">CONVERSATIONAL PROJECT ENQUIRY</p>
          <h2>A few details.<br /><em>A clear next step.</em></h2>
          <p className="form-intro">Answer a few short questions at your own pace. Your answers remain in this page while you fill it out; the final step opens a WhatsApp draft for you to review and send. Nothing is sent automatically.</p>
          <EnquiryForm />
        </div>
      </section>
      <section className="contact-bottom">
        <p className="eyebrow eyebrow-light">THE SKY RISE CONSTRUCTIONS · BUILDERS & DEVELOPERS</p>
        <h2>Good things begin<br /><em>with a first conversation.</em></h2>
        <a className="button button-light" href="tel:+919121259407">Call +91 91212 59407 <ArrowIcon /></a>
      </section>
    </PageShell>
  )
}
