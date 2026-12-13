# The Sky Rise Constructions

A React, TypeScript and Vite website for The Sky Rise Constructions, with Home, About, Services, Projects, Project Details, Contact, Construction Guide, FAQs, Cost Estimator, Home Configurator and an admin CRM.

## Development

Use Node.js 22.13 or later:

```sh
npm install
npm run dev
```

The website runs through Vite and the enquiry API runs at `127.0.0.1:4174`. Every enquiry page sends submissions to the same API. The API requires a configured Google Sheet and both administrator password hashes; it fails at startup if these are missing instead of silently falling back to local storage.

## Connect one Google Sheet

1. Create a Google Cloud project and enable the **Google Sheets API**.
2. Create a service account and a JSON key. Keep the key outside the repository and add its full JSON contents to the hosting platform's secret manager as `GOOGLE_SERVICE_ACCOUNT_JSON`.
3. Create one Google spreadsheet. Copy its ID from the URL (`/spreadsheets/d/<ID>/edit`) and share the spreadsheet with the service account's `client_email` as an **Editor**. Do not enable public link access.
4. Configure the environment variables below. The API creates a `Leads` tab and its header row if the tab is missing or blank. A tab with a different non-empty header is rejected rather than overwritten.

```text
GOOGLE_SERVICE_ACCOUNT_JSON=<service-account JSON stored as a server secret>
GOOGLE_SHEETS_SPREADSHEET_ID=<spreadsheet ID>
GOOGLE_SHEETS_TAB=Leads
```

The `Leads` header row is:

```text
Lead ID | Submission ID | Name | Phone / WhatsApp | Email | Project type | Project location | Selected requirements (JSON) | Source page | Submitted at | Lead status | Admin notes | Updated at
```

For local PowerShell development, load the service-account JSON from a private file outside the repository and set the spreadsheet ID in the same terminal before starting `npm run dev`:

```powershell
$env:GOOGLE_SERVICE_ACCOUNT_JSON = Get-Content -LiteralPath 'D:\private\google-service-account.json' -Raw
$env:GOOGLE_SHEETS_SPREADSHEET_ID = '<spreadsheet ID>'
$env:GOOGLE_SHEETS_TAB = 'Leads'
```

The server uses Google service-account authentication with the Sheets API scope. Credentials are only read server-side; they are never included in the frontend bundle or sent to visitors.

## Admin account

The only supported administrator is Shoaib, who signs in at:

- Local: `http://localhost:5173/admin`
- Production: `https://your-verified-domain/admin`

Create or rotate Shoaib's memorable passphrase in an interactive terminal:

```sh
npm run admin:hash-password -- Shoaib
```

The command prompts for the passphrase twice without echoing it and prints a salted scrypt hash assignment. Set it in the server's secret manager as `ADMIN_SHOAIB_PASSWORD_HASH`. Passwords must be 14-200 characters; four unrelated words are a memorable option. Never put the passphrase or generated hash in frontend code, a committed file, or this README. Remove the obsolete `ADMIN_ATEEQ_PASSWORD_HASH` from the deployment secret manager; the application no longer loads or accepts it.

Generate a session signing key once, then store it as the server secret `ADMIN_SESSION_SECRET`:

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Admin sessions are HttpOnly, SameSite cookies, expire after eight hours, and are invalidated on application restart or when Shoaib's password hash changes. To change the password, rerun `npm run admin:hash-password -- Shoaib`, replace `ADMIN_SHOAIB_PASSWORD_HASH` in the server secret manager, and restart the API. No admin password or session is stored in the Google Sheet.

## Shared CRM and lead storage

The Google spreadsheet configured by `GOOGLE_SHEETS_SPREADSHEET_ID` is the single lead database for the entire site. Each successful submission appends one row containing the customer name, phone, optional email, project type, selected requirements, source page, submission time, lead status, and admin notes. A submission ID prevents retry duplicates. Status changes, notes, deletion, search, filters, dashboard totals, recent enquiries, and CSV export all use that same sheet. Shoaib manages the rows through `/admin`.

The application does not use SQLite or browser `localStorage` for leads. The old ignored local file `.data/skyrise-development.sqlite` is not read or modified by this implementation; at the last inspection it contained no admin accounts or leads. It is left on disk as a precaution and can be removed manually after confirming that no other process needs it.

Keep the spreadsheet private and restrict its editor list to the service account and authorized business staff. Protect access to service-account and password-hash secrets. Google Sheets version history and the admin dashboard's **Export CSV** action can be used for recovery copies; store exported copies in a private location. The API requires a single application instance so its write queue can serialize updates and avoid duplicate rows.

## Production deployment

Use a Node.js host reachable by the website, run a single API instance, terminate TLS at the host or trusted reverse proxy, and configure these server-side environment variables:

- `NODE_ENV=production`
- `PUBLIC_ORIGIN=https://your-verified-domain` — exact HTTPS origin, with no path
- `GOOGLE_SERVICE_ACCOUNT_JSON` — service-account JSON in the host's secret manager
- `GOOGLE_SHEETS_SPREADSHEET_ID` — ID of the one private CRM spreadsheet
- `GOOGLE_SHEETS_TAB=Leads` — optional; defaults to `Leads`
- `ADMIN_SHOAIB_PASSWORD_HASH` — generated with the command above
- `ADMIN_SESSION_SECRET` — random secret of at least 32 characters
- `PORT` — if required by the host
- `TRUST_PROXY` — only if behind a reverse proxy; set to its exact trusted address or range, never `true` or `*`

Set `VITE_SITE_URL` to the verified production origin when building. Then run:

```sh
npm run build
npm start
```

The Vercel deployment rewrites `/api/*` requests to `https://skyrise-h1hf.onrender.com/api/*` through `vercel.json`. This keeps CRM requests same-origin in the browser so the admin session cookie continues to work; no API base URL variable is needed in Vercel. On Render, set `PUBLIC_ORIGIN` to `https://skyrise-phi.vercel.app` (or the exact production frontend origin if using a custom domain).

Do not deploy service-account keys, session secrets, or admin hash values in `VITE_` variables. Do not put credential files in the website's public directory. The Vite development server denies `.data` and database-file paths; the production API serves only the built `dist` directory.

The build generates route-specific metadata, canonical URLs, JSON-LD, `sitemap.xml`, and a sitemap directive in `robots.txt`. Without a verified `VITE_SITE_URL`, it omits origin-dependent URLs and the sitemap rather than publishing placeholders. The cost estimator intentionally shows no monetary estimate until company-approved rates and assumptions are added to `src/data/constructionPricing.ts`. The company was established in June 2014; no founder personal experience years, qualifications, or awards are claimed.
