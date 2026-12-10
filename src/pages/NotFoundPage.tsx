import { Link } from '../router'
import { ArrowIcon, PageShell } from '../components/SiteLayout'

export function NotFoundPage() {
  return (
    <PageShell className="not-found-page">
      <section className="not-found-content">
        <p className="eyebrow">404 / PAGE NOT FOUND</p>
        <h1>Not every path<br /><em>leads somewhere.</em></h1>
        <p>The page you’re looking for may have moved or may no longer be available.</p>
        <Link className="button button-dark" to="/">Return to the homepage <ArrowIcon /></Link>
      </section>
    </PageShell>
  )
}
