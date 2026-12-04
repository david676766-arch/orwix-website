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
| `SITE_URL` | `https://your-domain.example` | Absolute addresses for the canonical link, Open Graph and Twitter images, `robots.txt` and `sitemap.xml`. Set it to the final public domain. |
| `VITE_CONTACT_ENDPOINT` | `https://your-domain.example/api/contact` | Where the contact form posts. Until it is set, the form shows the mail link instead of sending. See `docs/CONTACT_BACKEND.md`. |

Without `SITE_URL`, Vercel's production domain is used when Vercel provides it at build time. Without either, the build uses a local placeholder and is marked `noindex`, so an unconfigured build is not indexed by search engines.

Preview deployments are always `noindex` and disallow all crawling.

## What the build produces

- `index.html` with canonical, Open Graph, Twitter and JSON-LD tags, and `robots` set to `index, follow` only for an indexable production build.
- `robots.txt`, which blocks the design reference page (`/?system`) and points to the sitemap when the build is indexable.
- `sitemap.xml`, listing the home page, for indexable builds only.

## Before the first public launch

1. Set `SITE_URL` to the final domain and check the build log for the warning about it.
2. Set `VITE_CONTACT_ENDPOINT` once the backend exists, or accept that the form only shows the mail link.
3. Confirm the legal pages (privacy policy and, for German visitors, the imprint) and link them from the site.
4. Open `<your-domain>/robots.txt` and `<your-domain>/sitemap.xml` after the deployment and check them.
