# The Sky Rise Constructions

A React, TypeScript and Vite website for The Sky Rise Constructions, with Home, About, Services, Projects, Project Details, Contact, Construction Guide, FAQs, Cost Estimator, Home Configurator and an admin CRM.

## Development

Use Node.js 22.13 or later. Install packages and run the website and its API together:

```sh
npm install
npm run dev
```

The enquiry API runs at `127.0.0.1:4174`; Vite proxies same-origin `/api` requests to it. Local leads and admin accounts are stored in `.data/skyrise-development.sqlite`, which is ignored by Git. No default admin account or password is created.

Create the first local administrator in an interactive terminal:

```sh
npm run admin:create
```

The command asks for a username and a password of at least 14 characters; password input is not echoed. Run it in the same environment and with the same `DATABASE_PATH` as the API.

## Lead CRM and production deployment

The public enquiry form saves to a single SQLite database through the Node API. The admin interface is available at `/admin`. Admin passwords are scrypt-hashed; admin sessions use opaque, hashed database tokens in HttpOnly, SameSite cookies and expire after eight hours. Public submissions and sign-in attempts have basic rate limits. Lead requests are validated on the server, include a honeypot field, and use an idempotency key to avoid duplicate records after retries.

Production needs a Node.js host with a persistent writable volume and a single application instance for SQLite. Configure these environment variables in the hosting platform (never in frontend `VITE_` variables):

- `NODE_ENV=production`
- `PUBLIC_ORIGIN=https://your-verified-domain` — the exact HTTPS origin, with no path or trailing route
- `DATABASE_PATH=/path/on/persistent-volume/skyrise.sqlite`
- `PORT` — the port supplied by the host, if applicable
- `TRUST_PROXY` — only when running behind a reverse proxy; set this to that trusted proxy's exact address or range, never `true` or `*`

Set `VITE_SITE_URL` to the same verified production origin when building. Then run:

```sh
npm run build
npm start
npm run admin:create
```

Create the admin account after setting the production database path and environment. The admin-creation command must run in an interactive terminal attached to the same persistent database used by the deployed API. Do not put admin passwords, database credentials or private keys in source code or `VITE_` variables.

Terminate TLS at the hosting platform or trusted reverse proxy. Restrict access to the database volume, enable volume encryption and backups, and define an appropriate lead retention/deletion policy for the business. The CRM deliberately does not log submitted lead fields. The built-in rate limiter is process-local; multi-instance deployments need a shared rate-limit store and a multi-writer database such as managed PostgreSQL before scaling out. Do not deploy SQLite on an ephemeral filesystem.

Submissions are stored only after the visitor explicitly submits the two-step enquiry. The success state appears only after the API confirms the database write. WhatsApp is offered afterward as an optional channel. The admin API requires authentication for lead data, status changes, notes, deletion and CSV export.

## Production and existing tools

The build generates route-specific HTML metadata, canonical URLs, JSON-LD, `sitemap.xml`, and the sitemap directive in `robots.txt`. Without a verified `VITE_SITE_URL`, it omits origin-dependent URLs and the sitemap rather than publishing placeholders. The build also creates static HTML entry points for public routes and a `404.html` with `noindex`.

The construction cost estimator intentionally shows no monetary estimate until company-approved rates and assumptions are added to `src/data/constructionPricing.ts`. The home configurator and cost estimator each create a short project brief, which can be carried into the shared enquiry form. Neither tool saves a lead until the visitor submits their contact details.

The company was established in June 2014. Founder and company information is maintained in `src/data/seo.json`; no founder personal experience years, qualifications or awards are claimed. Gallery imagery is presented as reference material, not as verified completed Sky Rise projects.
