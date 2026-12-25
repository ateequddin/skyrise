import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { FloatingSocialLinks, Footer, Header, InformationStrip } from './components/SiteLayout'
import { ServiceLandingPage, type ServiceLandingKey } from './pages/ServiceLandingPage'

export function render(url: ServiceLandingKey): string {
  return renderToString(
    <StaticRouter location={url}>
      <div className="site-shell">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <InformationStrip />
        <Header />
        <main id="main-content" tabIndex={-1}>
          <ServiceLandingPage routePath={url} />
        </main>
        <Footer showCta />
        <FloatingSocialLinks />
      </div>
    </StaticRouter>,
  )
}
