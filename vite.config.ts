import { rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Dev server stays at '/'. Production builds use relative asset paths so the
// same build can be hosted at any URL.
//
// `npm run build:single` produces dist-single/index.html: one self-contained
// file (JS, CSS and fonts inlined) that opens from disk or from a sandboxed
// preview without module-loading or CORS requirements.

// The canonical public address of the site. Canonical, Open Graph and sitemap links are
// absolute, so they are fixed at build time. SITE_URL overrides it (for example a staging domain).
const CANONICAL_SITE = 'https://www.orwix.studio'

function siteSettings() {
  const explicit = process.env.SITE_URL?.trim().replace(/\/+$/, '') ?? ''
  const vercelEnv = process.env.VERCEL_ENV?.trim() ?? ''
  // Only the production deployment on Vercel is indexed. Previews, and local builds
  // outside Vercel, stay noindex unless SITE_URL is set explicitly.
  const indexable = vercelEnv ? vercelEnv === 'production' : explicit !== ''
  return {
    url: explicit || CANONICAL_SITE,
    indexable,
  }
}

function seo(single: boolean): Plugin {
  const site = siteSettings()
  const today = new Date().toISOString().slice(0, 10)
  let outDir = 'dist'
  let root = process.cwd()
  return {
    name: 'orwix-seo',
    configResolved(config) {
      outDir = config.build.outDir
      root = config.root
    },
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_URL__', site.url)
        .replace('__ROBOTS__', site.indexable ? 'index, follow' : 'noindex, nofollow')
    },
    // Runs after public/ is copied, so these files always match the build's environment.
    // public/robots.txt and public/sitemap.xml are the production copies used by the dev server.
    writeBundle() {
      if (single) return
      const dir = resolve(root, outDir)
      const robots = site.indexable
        ? `User-agent: *\nAllow: /\nDisallow: /*?system\n\nSitemap: ${site.url}/sitemap.xml\n`
        : 'User-agent: *\nDisallow: /\n'
      writeFileSync(join(dir, 'robots.txt'), robots)
      if (!site.indexable) {
        rmSync(join(dir, 'sitemap.xml'), { force: true })
        return
      }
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
      writeFileSync(join(dir, 'sitemap.xml'), sitemap)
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
