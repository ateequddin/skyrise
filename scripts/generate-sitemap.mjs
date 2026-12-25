import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { loadEnv } from 'vite'

const config = JSON.parse(await readFile(new URL('../src/data/seo.json', import.meta.url), 'utf8'))
const projects = JSON.parse(await readFile(new URL('../src/data/projects.json', import.meta.url), 'utf8'))
const services = JSON.parse(await readFile(new URL('../src/data/services.json', import.meta.url), 'utf8'))
const env = loadEnv('production', process.cwd(), 'VITE_')
const configuredUrl = (process.env.VITE_SITE_URL || env.VITE_SITE_URL || '').trim()
let siteOrigin = null

if (configuredUrl) {
  let url
  try {
    url = new URL(configuredUrl)
  } catch {
    throw new Error('VITE_SITE_URL must be a valid HTTP(S) origin with no path, query, or hash.')
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('VITE_SITE_URL must be an HTTP(S) origin with no path, query, or hash.')
  }
  siteOrigin = url.origin
}

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')
const absoluteUrl = (path) => siteOrigin ? new URL(path.replace(/^\//, ''), `${siteOrigin}/`).href : null
const routes = Object.entries(config.pages).map(([path, page]) => ({ path, ...page }))
const projectRoutes = projects.map((project) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) || !project.title) {
    throw new Error(`Invalid published project entry: ${project.slug || '(missing slug)'}`)
  }
  return {
    path: `/projects/${project.slug}`,
    name: project.title,
    title: `${project.title} | ${config.name}`,
    description: project.description || `${project.title} is a verified project from ${config.name}.`,
  }
})
const allRoutes = [...routes, ...projectRoutes]

for (const field of ['title', 'description']) {
  const values = allRoutes.map((page) => page[field])
  if (new Set(values).size !== values.length) {
    throw new Error(`SEO configuration contains duplicate page ${field}s.`)
  }
}

const serviceLandingDetails = {
  '/house-construction-in-hyderabad': {
    name: 'House Construction in Hyderabad',
    description: 'Independent house and residential building construction in Hyderabad, from plot planning and structural engineering to finishing and handover.',
  },
  '/villa-construction-in-hyderabad': {
    name: 'Villa Construction in Hyderabad',
    description: 'Custom villa construction in Hyderabad with architectural coordination, civil engineering, and quality site supervision.',
  },
  '/commercial-building-construction-in-hyderabad': {
    name: 'Commercial Building Construction in Hyderabad',
    description: 'Commercial building, office, and retail space construction in Hyderabad guided by structural standards and project timelines.',
  },
  '/home-renovation-in-hyderabad': {
    name: 'Home Renovation in Hyderabad',
    description: 'Home renovation, structural remodelling, and interior upgrades for existing properties across Hyderabad.',
  },
}

function jsonLd(page, canonical, path, isNotFound = false) {
  const organizationId = siteOrigin ? `${siteOrigin}/#organization` : undefined
  const websiteId = siteOrigin ? `${siteOrigin}/#website` : undefined
  const breadcrumbId = canonical ? `${canonical}#breadcrumb` : undefined
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${config.address.streetAddress}, ${config.address.addressLocality}, ${config.address.addressRegion} ${config.address.postalCode}, India`)}`
  const organization = {
    '@type': 'GeneralContractor',
    ...(organizationId ? { '@id': organizationId } : {}),
    name: config.name,
    telephone: config.telephone,
    foundingDate: '2014-06',
    founder: {
      '@type': 'Person',
      name: config.profile.founder.name,
      jobTitle: config.profile.founder.role,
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
    address: { '@type': 'PostalAddress', ...config.address },
    ...(siteOrigin ? { url: siteOrigin, logo: absoluteUrl(config.logoPath) } : {}),
  }
  const website = {
    '@type': 'WebSite',
    ...(websiteId ? { '@id': websiteId, url: siteOrigin } : {}),
    name: config.name,
    publisher: organizationId ? { '@id': organizationId } : organization,
    inLanguage: 'en-IN',
  }
  const serviceLanding = serviceLandingDetails[path]
  const webPage = {
    '@type': 'WebPage',
    ...(canonical ? { '@id': `${canonical}#webpage`, url: canonical } : {}),
    name: page.title,
    description: page.description,
    isPartOf: websiteId ? { '@id': websiteId } : website,
    inLanguage: 'en-IN',
    ...(breadcrumbId ? { breadcrumb: { '@id': breadcrumbId } } : {}),
    ...(path === '/services' ? {
      mainEntity: services.map((service) => ({
        '@type': 'Service',
        name: service.title,
        description: service.description,
        provider: organizationId ? { '@id': organizationId } : organization,
        areaServed: 'Hyderabad, Telangana',
      })),
    } : {}),
    ...(serviceLanding ? {
      mainEntity: {
        '@type': 'Service',
        name: serviceLanding.name,
        description: serviceLanding.description,
        provider: organizationId ? { '@id': organizationId } : organization,
        areaServed: 'Hyderabad, Telangana',
      },
    } : {}),
  }
  const graph = [organization, website, webPage]

  if (!isNotFound && canonical && siteOrigin) {
    const breadcrumbs = page.name === 'Home'
      ? [{ name: 'Home', url: canonical }]
      : [{ name: 'Home', url: `${siteOrigin}/` }, { name: page.name, url: canonical }]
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

function routeMetadata(page, path, { noIndex = false } = {}) {
  const canonical = noIndex ? null : absoluteUrl(path)
  const socialImage = siteOrigin ? absoluteUrl(config.socialImagePath) : null
  const robotValue = noIndex ? 'noindex,follow' : 'index,follow,max-image-preview:large'
  const imageTags = socialImage ? `
    <meta property="og:image" content="${escapeHtml(socialImage)}" />
    <meta property="og:image:alt" content="${escapeHtml(config.name)} logo" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:image" content="${escapeHtml(socialImage)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(config.name)} logo" />` : ''
  const canonicalTag = canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}" />` : ''
  const openGraphUrl = canonical ? `<meta property="og:url" content="${escapeHtml(canonical)}" />` : ''
  const structuredData = jsonLd(page, canonical, path, noIndex)

  return `<title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="robots" content="${robotValue}" />
    ${canonicalTag}
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtml(config.name)}" />
    <meta property="og:locale" content="en_IN" />
    ${openGraphUrl}
    ${imageTags}
    <meta name="twitter:card" content="${socialImage ? 'summary_large_image' : 'summary'}" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <script type="application/ld+json" data-site-schema>${structuredData}</script>`
}

const template = await readFile('dist/index.html', 'utf8')
const marker = /<!-- ROUTE_SEO_START -->[\s\S]*?<!-- ROUTE_SEO_END -->/
if (!marker.test(template)) {
  throw new Error('Could not find route metadata markers in the built index.html.')
}
const { render: renderServiceLanding } = await import(new URL('../dist-ssr/entry-server.js', import.meta.url).href)

const renderPage = (page, path, options) => {
  let html = template.replace(
    marker,
    `<!-- ROUTE_SEO_START -->\n    ${routeMetadata(page, path, options)}\n    <!-- ROUTE_SEO_END -->`,
  )
  if (serviceLandingDetails[path]) {
    const appHtml = renderServiceLanding(path)
    html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
  }
  return html
}

await writeFile('dist/index.html', renderPage(config.pages['/'], '/'), 'utf8')
for (const page of allRoutes.filter((item) => item.path !== '/')) {
  const outputDirectory = join('dist', page.path.slice(1))
  await mkdir(outputDirectory, { recursive: true })
  await writeFile(join(outputDirectory, 'index.html'), renderPage(page, page.path), 'utf8')
}

const notFoundPage = { ...config.notFound }
await writeFile('dist/404.html', renderPage(notFoundPage, '/404.html', { noIndex: true }), 'utf8')

const robots = siteOrigin
  ? `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', `${siteOrigin}/`).href}\n`
  : 'User-agent: *\nAllow: /\n'
await writeFile('dist/robots.txt', robots, 'utf8')

if (siteOrigin) {
  const entries = allRoutes
    .map((page) => `  <url><loc>${escapeHtml(absoluteUrl(page.path))}</loc></url>`)
    .join('\n')
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
  await writeFile('dist/sitemap.xml', sitemap, 'utf8')
} else {
  console.info('Canonical URLs and sitemap omitted: set VITE_SITE_URL to the verified production origin.')
}
