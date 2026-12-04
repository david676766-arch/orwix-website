import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Dev server stays at '/'. Production builds use relative asset paths so the
// same build can be hosted at any URL.
//
// `npm run build:single` produces dist-single/index.html: one self-contained
// file (JS, CSS and fonts inlined) that opens from disk or from a sandboxed
// preview without module-loading or CORS requirements.

const LOCAL_SITE = 'http://localhost:4173'

/**
 * The public address of the site. Canonical, Open Graph and sitemap links must be
 * absolute, so they are fixed at build time: SITE_URL first, then the production
 * domain Vercel exposes to builds, then a local placeholder that marks the build noindex.
 */
function siteSettings() {
  const explicit = process.env.SITE_URL?.trim() ?? ''
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ?? ''
  const fromEnv = explicit || (vercel ? (vercel.startsWith('http') ? vercel : `https://${vercel}`) : '')
  // only the production deployment may be indexed: previews and unconfigured builds stay out of search
  const indexable = fromEnv !== '' && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
  return {
    url: (fromEnv || LOCAL_SITE).replace(/\/+$/, ''),
    configured: fromEnv !== '',
    indexable,
  }
}

function seo(single: boolean): Plugin {
  const site = siteSettings()
  const today = new Date().toISOString().slice(0, 10)
  return {
    name: 'orvix-seo',
    buildStart() {
      if (!site.configured) {
        this.warn(
          `SITE_URL is not set: canonical, Open Graph and sitemap use ${LOCAL_SITE}, and the build is marked noindex. Set SITE_URL to the public address before publishing.`,
        )
      }
    },
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_URL__', site.url)
        .replace('__ROBOTS__', site.indexable ? 'index, follow' : 'noindex, nofollow')
    },
    generateBundle() {
      if (single) return
      const robots = site.indexable
        ? `User-agent: *\nAllow: /\nDisallow: /*?system\n\nSitemap: ${site.url}/sitemap.xml\n`
        : 'User-agent: *\nDisallow: /\n'
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
      if (!site.indexable) return
      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        `    <loc>${site.url}/</loc>`,
        `    <lastmod>${today}</lastmod>`,
        '    <changefreq>monthly</changefreq>',
        '    <priority>1.0</priority>',
        '  </url>',
        '</urlset>',
        '',
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    },
  }
}

export default defineConfig(({ command, mode }) => {
  const single = mode === 'single'
  return {
    base: command === 'build' ? './' : '/',
    plugins: [react(), seo(single), ...(single ? [viteSingleFile()] : [])],
    build: single
      ? {
          outDir: 'dist-single',
          assetsInlineLimit: 4_000_000,
          cssCodeSplit: false,
          rollupOptions: { output: { inlineDynamicImports: true } },
        }
      : {
          // split the 3D code so the first paint stays light
          rollupOptions: {
            output: {
              manualChunks(id) {
                if (id.includes('node_modules/three/') || id.includes('@react-three/fiber') || id.includes('@react-three/drei')) return 'three'
                if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis') || id.includes('node_modules/motion')) return 'motion'
                return undefined
              },
            },
          },
        },
  }
})
