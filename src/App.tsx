import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import { FloatingSocialLinks, Footer, Header, InformationStrip } from './components/SiteLayout'
import seo from './data/seo.json'
import { projects, services } from './data'
import './App.css'

const HomePage = lazy(() => import('./pages/HomePage').then(({ HomePage: Page }) => ({ default: Page })))
const AboutPage = lazy(() => import('./pages/AboutPage').then(({ AboutPage: Page }) => ({ default: Page })))
const ServicesPage = lazy(() => import('./pages/ServicesPage').then(({ ServicesPage: Page }) => ({ default: Page })))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then(({ ProjectsPage: Page }) => ({ default: Page })))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage').then(({ ProjectDetailPage: Page }) => ({ default: Page })))
const ContactPage = lazy(() => import('./pages/ContactPage').then(({ ContactPage: Page }) => ({ default: Page })))
const ConstructionGuidePage = lazy(() => import('./pages/ConstructionGuidePage').then(({ ConstructionGuidePage: Page }) => ({ default: Page })))
const FaqPage = lazy(() => import('./pages/FaqPage').then(({ FaqPage: Page }) => ({ default: Page })))
const CostEstimatorPage = lazy(() => import('./pages/CostEstimatorPage').then(({ CostEstimatorPage: Page }) => ({ default: Page })))
const HomeConfiguratorPage = lazy(() => import('./pages/HomeConfiguratorPage').then(({ HomeConfiguratorPage: Page }) => ({ default: Page })))
const ServiceLandingPage = lazy(() => import('./pages/ServiceLandingPage').then(({ ServiceLandingPage: Page }) => ({ default: Page })))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(({ NotFoundPage: Page }) => ({ default: Page })))

function configuredOrigin() {
  const configuredUrl = import.meta.env.VITE_SITE_URL?.trim()
  if (!configuredUrl) return null
  try {
    const base = new URL(configuredUrl)
    if (!['http:', 'https:'].includes(base.protocol) || base.pathname !== '/' || base.search || base.hash) return null
    return base.origin
  } catch {
    return null
  }
}

function canonicalFor(pathname: string, origin: string | null) {
  return origin ? new URL(pathname.replace(/^\//, ''), `${origin}/`).href : null
}

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string | null) {
  let element = document.querySelector<HTMLMetaElement>(selector)
  if (!content) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.append(element)
  }
  element.content = content
}

function structuredData(title: string, description: string, canonicalHref: string | null, origin: string | null, pageName: string, routePath: string) {
  const organizationId = origin ? `${origin}/#organization` : undefined
  const websiteId = origin ? `${origin}/#website` : undefined
  const breadcrumbId = canonicalHref ? `${canonicalHref}#breadcrumb` : undefined
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${seo.address.streetAddress}, ${seo.address.addressLocality}, ${seo.address.addressRegion} ${seo.address.postalCode}, India`)}`
  const organization = {
    '@type': 'GeneralContractor',
    ...(organizationId ? { '@id': organizationId } : {}),
    name: seo.name,
    telephone: seo.telephone,
    foundingDate: '2014-06',
    founder: {
      '@type': 'Person',
      name: seo.profile.founder.name,
      jobTitle: seo.profile.founder.role,
    },
    areaServed: {
      '@type': 'City',
      name: 'Hyderabad',
      containedInPlace: {
        '@type': 'State',
        name: 'Telangana',
      },
    },
    hasMap: mapUrl,
    address: {
      '@type': 'PostalAddress',
      ...seo.address,
    },
    ...(origin ? { url: origin, logo: new URL(seo.logoPath, origin).href } : {}),
  }
  const website = {
    '@type': 'WebSite',
    ...(websiteId ? { '@id': websiteId, url: origin } : {}),
    name: seo.name,
    publisher: organizationId ? { '@id': organizationId } : organization,
    inLanguage: 'en-IN',
  }
  const webPage = {
    '@type': 'WebPage',
    ...(canonicalHref ? { '@id': `${canonicalHref}#webpage`, url: canonicalHref } : {}),
    name: title,
    description,
    isPartOf: websiteId ? { '@id': websiteId } : website,
    inLanguage: 'en-IN',
    ...(breadcrumbId ? { breadcrumb: { '@id': breadcrumbId } } : {}),
    ...(routePath === '/services' ? {
      mainEntity: services.map((service) => ({
        '@type': 'Service',
        name: service.title,
        description: service.description,
        provider: organizationId ? { '@id': organizationId } : organization,
      })),
    } : {}),
  }
  const graph: Record<string, unknown>[] = [organization, website, webPage]
  if (canonicalHref && origin) {
    const breadcrumbs = pageName === 'Home'
      ? [{ name: 'Home', url: canonicalHref }]
      : [{ name: 'Home', url: `${origin}/` }, { name: pageName, url: canonicalHref }]
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

function PageMetadata() {
  const { pathname } = useLocation()
  const routePath = pathname.replace(/\/+$/, '') || '/'
  const projectSlug = routePath.startsWith('/projects/') ? routePath.slice('/projects/'.length) : ''
  const project = projects.find((item) => item.slug === projectSlug)
  const page = seo.pages[routePath as keyof typeof seo.pages]
  const isKnownPage = Boolean(page)
  const meta = project
    ? {
        title: `${project.title} | ${seo.name}`,
        description: project.description || `${project.title} is a verified project from ${seo.name}.`,
        name: project.title,
      }
    : page ?? {
        name: seo.notFound.name,
        title: projectSlug ? `Project Not Published | ${seo.name}` : seo.notFound.title,
        description: projectSlug
          ? `The project “${projectSlug}” has not been published. ${seo.name} shares only verified project information.`
          : seo.notFound.description,
      }
  const shouldNoIndex = !isKnownPage && !project
  const origin = configuredOrigin()
  const canonicalHref = shouldNoIndex ? null : canonicalFor(routePath, origin)

  useEffect(() => {
    document.title = meta.title
    const robotsValue = shouldNoIndex ? 'noindex,follow' : 'index,follow,max-image-preview:large'
    setMeta('meta[name="description"]', 'name', 'description', meta.description)
    setMeta('meta[name="robots"]', 'name', 'robots', robotsValue)
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description)
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website')
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', seo.name)
    setMeta('meta[property="og:locale"]', 'property', 'og:locale', 'en_IN')
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalHref)
    const socialImage = origin ? new URL(seo.socialImagePath, origin).href : null
    setMeta('meta[property="og:image"]', 'property', 'og:image', socialImage)
    setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', socialImage ? `${seo.name} logo` : null)
    setMeta('meta[property="og:image:type"]', 'property', 'og:image:type', socialImage ? 'image/jpeg' : null)
    setMeta('meta[property="og:image:width"]', 'property', 'og:image:width', socialImage ? '1200' : null)
    setMeta('meta[property="og:image:height"]', 'property', 'og:image:height', socialImage ? '630' : null)
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', socialImage ? 'summary_large_image' : 'summary')
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description)
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', socialImage)
    setMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', socialImage ? `${seo.name} logo` : null)
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonicalHref) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.append(canonical)
      }
      canonical.href = canonicalHref
    } else {
      canonical?.remove()
    }
    let schema = document.querySelector<HTMLScriptElement>('script[data-site-schema]')
    if (!schema) {
      schema = document.createElement('script')
      schema.type = 'application/ld+json'
      schema.dataset.siteSchema = 'true'
      document.head.append(schema)
    }
    schema.textContent = structuredData(meta.title, meta.description, canonicalHref, origin, meta.name, routePath)
  }, [canonicalHref, meta.description, meta.name, meta.title, origin, shouldNoIndex])

  return null
}

function ProjectDetailRoute() {
  const { slug = '' } = useParams()
  return <ProjectDetailPage slug={slug} />
}

function App() {
  const { pathname } = useLocation()

  return (
    <div className={`site-shell${pathname === '/' ? ' site-shell-home' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <InformationStrip />
      <Header />
      <main id="main-content" tabIndex={-1}>
        <PageMetadata />
        <Suspense fallback={<div className="route-loading" role="status">Loading page...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailRoute />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/construction-guide" element={<ConstructionGuidePage />} />
            <Route path="/faqs" element={<FaqPage />} />
            <Route path="/construction-cost-estimator" element={<CostEstimatorPage />} />
            <Route path="/home-configurator" element={<HomeConfiguratorPage />} />
            <Route path="/house-construction-in-hyderabad" element={<ServiceLandingPage routePath="/house-construction-in-hyderabad" />} />
            <Route path="/villa-construction-in-hyderabad" element={<ServiceLandingPage routePath="/villa-construction-in-hyderabad" />} />
            <Route path="/commercial-building-construction-in-hyderabad" element={<ServiceLandingPage routePath="/commercial-building-construction-in-hyderabad" />} />
            <Route path="/home-renovation-in-hyderabad" element={<ServiceLandingPage routePath="/home-renovation-in-hyderabad" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer showCta={pathname.replace(/\/+$/, '') !== '/about'} />
      <FloatingSocialLinks />
    </div>
  )
}

export default App
