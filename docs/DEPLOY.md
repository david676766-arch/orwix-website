# Deploying to Vercel

The site is a static Vite build. Vercel detects the framework automatically; the settings below are the ones this project was tested with.

## Project settings

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Install command | `npm ci` (uses `package-lock.json`) |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 22 |

`vercel.json` adds security headers and long-lived caching for hashed build assets (`/assets/*`) and images (`/images/*`).

## Environment variables (Production)

Set these in the Vercel project settings, not in the repository.

| Name | Example | Purpose |
| --- | --- | --- |
| `SITE_URL` | `https://www.orwix.studio` (default in `vite.config.ts`) | Absolute addresses for the canonical link, Open Graph and Twitter images, `robots.txt` and `sitemap.xml`. Only needed to override the default, for example for a staging domain. |
| `VITE_CONTACT_ENDPOINT` | `https://your-domain.example/api/contact` | Where the contact form posts. Until it is set, the form shows the mail link instead of sending. See `docs/CONTACT_BACKEND.md`. |

The canonical domain is `https://www.orwix.studio`. Only the Vercel production deployment is indexable. Preview deployments and local builds are `noindex`, and disallow all crawling, unless `SITE_URL` is set outside Vercel.

`vercel.json` redirects `orwix.studio` (without `www`) to `https://www.orwix.studio` with a permanent 301. Attach both domains to the project in Vercel, with `www` as the primary one.

## What the build produces

- `index.html` with canonical, Open Graph, Twitter and JSON-LD tags, and `robots` set to `index, follow` only for an indexable production build.
- `robots.txt`, which blocks the design reference page (`/?system`) and points to the sitemap when the build is indexable.
- `sitemap.xml`, listing the home page, for indexable builds only.

## Before the first public launch

1. Attach `www.orwix.studio` (primary) and `orwix.studio` to the Vercel project, and confirm the domain is verified.
2. Set `VITE_CONTACT_ENDPOINT` once the backend exists, or accept that the form only shows the mail link.
3. Confirm the legal pages (privacy policy and, for German visitors, the imprint) and link them from the site.
4. After the deployment, open `https://www.orwix.studio/robots.txt` and `https://www.orwix.studio/sitemap.xml` and check them. Then check that `https://orwix.studio/` redirects to `https://www.orwix.studio/`.
5. In Google Search Console, add the property `https://www.orwix.studio/`, verify it, and submit `https://www.orwix.studio/sitemap.xml`. Use URL inspection on the home page to request indexing.
