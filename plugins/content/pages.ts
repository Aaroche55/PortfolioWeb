import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { HOME_TITLE, pageTitle, SITE_NAME, SITE_URL } from '../../src/app/meta.ts'
import type { Profile, VfsFile } from '../../src/vfs/types.ts'
import type { CompiledContent } from './compile.ts'

/**
 * Writes one HTML file per page, so every URL has its own title,
 * description, canonical link and link-preview tags. Social sites and many
 * crawlers don't run JavaScript, so this is what they see. Each page also
 * includes a readable fallback for visitors without JavaScript. Also writes
 * 404.html, sitemap.xml and robots.txt.
 *
 * GitHub Pages serves `/experience/dell` from `experience/dell.html`, so
 * routes map straight to files and need no redirects.
 */

const HOME_PATH = 'README.md'
const OG_IMAGE = '/og-image.png'

interface Page {
  /** URL path, e.g. `/about`. */
  route: string
  title: string
  description: string
  /** The URL search engines should treat as the page's address. */
  canonical: string
  /** HTML shown when JavaScript is off. */
  fallback: string
  structuredData?: object
  noindex?: boolean
}

function escape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function personData(profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: SITE_URL,
    description: profile.tagline,
    sameAs: profile.links.map((link) => link.url),
    ...(profile.location && { homeLocation: { '@type': 'Place', name: profile.location } }),
    ...(profile.education && {
      alumniOf: { '@type': 'CollegeOrUniversity', name: profile.education.institution },
    }),
    knowsAbout: profile.keywords,
  }
}

function headTags(page: Page): string {
  const url = `${SITE_URL}${page.route === '/' ? '' : page.route}`
  const canonical = `${SITE_URL}${page.canonical === '/' ? '' : page.canonical}`
  const tags = [
    `<link rel="canonical" href="${escape(canonical)}" />`,
    `<meta property="og:type" content="${page.route === '/' ? 'profile' : 'website'}" />`,
    `<meta property="og:site_name" content="${escape(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<meta property="og:image" content="${SITE_URL}${OG_IMAGE}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escape(page.title)}" />`,
    `<meta name="twitter:description" content="${escape(page.description)}" />`,
    `<meta name="twitter:image" content="${SITE_URL}${OG_IMAGE}" />`,
  ]
  if (page.noindex) tags.push('<meta name="robots" content="noindex" />')
  if (page.structuredData) {
    // `<` is escaped so the JSON can't close the script tag early.
    const json = JSON.stringify(page.structuredData).replace(/</g, '\\u003c')
    tags.push(`<script type="application/ld+json">${json}</script>`)
  }
  return tags.map((tag) => `    ${tag}`).join('\n')
}

function render(template: string, page: Page): string {
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(page.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escape(page.description)}" />\n${headTags(page)}`,
    )
    .replace(
      '<div id="root"></div>',
      `<div id="root"></div>\n    <noscript>${page.fallback}</noscript>`,
    )
}

/** A plain, readable version of a page for visitors without JavaScript. */
function fallback(files: VfsFile[], body: string): string {
  const nav = files
    .map((file) => `<a href="${escape(file.route)}">${escape(file.name)}</a>`)
    .join(' · ')
  return [
    '<style>body{overflow:auto}#root{display:none}.nojs{max-width:760px;margin:2rem auto;padding:0 1.5rem}.nojs nav{margin-bottom:2rem;font-size:13px;line-height:1.9}</style>',
    '<div class="nojs">',
    `<nav aria-label="Pages">${nav}</nav>`,
    `<div class="markdown">${body}</div>`,
    '</div>',
  ].join('')
}

function buildPages(content: CompiledContent): Page[] {
  const files = content.files.map((compiled) => compiled.file)
  const byPath = new Map(content.files.map((compiled) => [compiled.file.path, compiled]))

  const pageFor = (path: string, route: string): Page | undefined => {
    const compiled = byPath.get(path)
    if (!compiled) return undefined
    const { file } = compiled
    const isHome = path === HOME_PATH
    const preview = compiled.content?.preview
    const body =
      preview?.view === 'markdown'
        ? preview.html
        : `<h1>${escape(file.title)}</h1><p>${escape(file.description)}</p>`
    return {
      route,
      title: pageTitle(file.title, isHome),
      description: file.description || content.profile.tagline,
      canonical: file.route,
      fallback: fallback(files, body),
      structuredData: isHome || path === 'about.md' ? personData(content.profile) : undefined,
    }
  }

  const pages = files.flatMap((file) => pageFor(file.path, file.route) ?? [])
  // Folder URLs like /experience show their first file; that file's URL is canonical.
  for (const [route, path] of Object.entries(content.redirects)) {
    const page = pageFor(path, route)
    if (page) pages.push(page)
  }
  pages.push({
    route: '/welcome',
    title: pageTitle('Welcome', false),
    description: content.profile.tagline,
    canonical: '/welcome',
    fallback: fallback(files, `<h1>${escape(content.profile.name)}</h1>`),
  })
  return pages
}

/** Where a route's HTML file goes: `/` → index.html, `/a/b` → a/b.html. */
function fileForRoute(route: string): string {
  return route === '/' ? 'index.html' : `${route.slice(1)}.html`
}

export async function writePages(outDir: string, content: CompiledContent): Promise<void> {
  const template = await readFile(join(outDir, 'index.html'), 'utf8')
  const pages = buildPages(content)
  const folderRoutes = new Set(Object.keys(content.redirects))

  const write = async (relativePath: string, html: string) => {
    const path = join(outDir, relativePath)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, html)
  }

  for (const page of pages) {
    const html = render(template, page)
    await write(fileForRoute(page.route), html)
    // A folder URL may resolve to the folder itself, so give it an index too.
    if (folderRoutes.has(page.route)) await write(`${page.route.slice(1)}/index.html`, html)
  }

  // Unknown URLs: the app shows the home page and corrects the URL.
  const files = content.files.map((compiled) => compiled.file)
  await write(
    '404.html',
    render(template, {
      route: '/404',
      title: HOME_TITLE,
      description: content.profile.tagline,
      canonical: '/',
      fallback: fallback(files, '<h1>Page not found</h1>'),
      noindex: true,
    }),
  )

  const today = new Date().toISOString().slice(0, 10)
  const urls = pages
    .filter((page) => page.canonical === page.route)
    .map(
      (page) =>
        `  <url><loc>${SITE_URL}${page.route === '/' ? '/' : page.route}</loc><lastmod>${today}</lastmod></url>`,
    )
  await write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  )
  await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
}
