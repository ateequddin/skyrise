# The Sky Rise Constructions

A React, TypeScript and Vite website for The Sky Rise Constructions, with Home, About, Services, Projects, Project Details, Contact, Construction Guide, FAQs, Cost Estimator, Home Configurator and not-found routes.

## Development

```sh
npm install
npm run dev
```

## Production

```sh
npm run build
npm run preview
```

Set `VITE_SITE_URL` to the verified production origin before building. It must be an HTTP(S) origin with no path, query or hash. The build generates route-specific HTML metadata, canonical URLs, JSON-LD, `sitemap.xml`, and the sitemap directive in `robots.txt`. Without a confirmed origin, it omits origin-dependent URLs and the sitemap rather than publishing placeholders.

The build also creates static HTML entry points for the public routes and a `404.html` with `noindex`. Configure the deployment host to serve these route files, fall back to `index.html` for client-side routes, and return `404.html` with an HTTP 404 status for unknown paths. The deployment platform is not configured in this repository. A production origin is not currently supplied, so add the verified `VITE_SITE_URL` in the deployment environment before publishing.

The multi-step contact enquiry validates in the browser and prepares a WhatsApp message; it does not submit to or store data on a website backend. Add portfolio entries only after project details and images have been verified and approved in `src/data/projects.json`.

The homepage identifies the supplied portrait as the founder but does not publish an unverified name or personal biography. Add those details only after the company approves them. The Open Graph preview uses a brand-only image derived from the supplied logo, not project photography.

The construction cost estimator intentionally shows no monetary estimate until company-approved rates and assumptions are added to `src/data/constructionPricing.ts`. It currently creates a project requirement summary only. The home configurator prepares a visitor-controlled WhatsApp draft and printable brief; neither tool stores submissions on a backend.
