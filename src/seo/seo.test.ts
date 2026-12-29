// @vitest-environment jsdom
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { escapeHtml, injectRouteHead, sitemapXml } from './html.ts'
import { writeSeoOutput } from './prerender.ts'
import {
	FALLBACK_TITLE,
	htmlOutputPath,
	LEGACY_REDIRECTS,
	LIVE_ROUTES,
	liveSitemapUrls,
	NOT_FOUND_META,
	OG_IMAGE_URL,
	SITE_ORIGIN,
	canonicalUrl,
} from './routes.ts'

const SPA_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="description"
      content="CougarCalc — PodParlor (https://podparlor.com), local Mac podcast apps and free calculators for guitar builders and live sound."
    />
    <title>CougarCalc — PodParlor</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`

const REQUIRED_PATHS = [
	'/',
	'/apps/',
	'/apps/the-strip/',
	'/apps/the-decks/',
	'/apps/the-cut/',
	'/apps/the-roof/',
	'/tools/',
	'/audio-live-sound/',
	'/guitar-building/',
	'/guitar-building/visualizer/',
	'/audio-live-sound/speaker-delay/',
	'/audio-live-sound/max-spl/',
	'/audio-live-sound/gain-staging-dbu-dbfs/',
	'/audio-live-sound/wireless-antenna-spacing/',
	'/audio-live-sound/speaker-cable-loss/',
	'/audio-live-sound/phantom-power-budget/',
	'/audio-live-sound/show-latency/',
	'/audio-live-sound/speaker-impedance/',
	'/audio-live-sound/cardioid-sub-array/',
	'/audio-live-sound/70v-tap/',
	'/audio-live-sound/noise-dose/',
	'/audio-live-sound/sub-main-crossover-delay/',
	'/guitar-building/fret-position-calculator/',
	'/guitar-building/string-tension-calculator/',
	'/guitar-building/nut-spacing-slot-width/',
	'/guitar-building/action-worksheet/',
	'/guitar-building/pickup-pole-spacing/',
	'/guitar-building/bridge-placement/',
	'/guitar-building/scale-length-compare/',
	'/guitar-building/saddle-compensation/',
	'/guitar-building/string-set-tension/',
	'/guitar-building/nut-height-first-fret/',
	'/guitar-building/fretboard-radius-sagitta/',
	'/guitar-building/neck-taper-width/',
	'/podcast-editing/',
	'/about/',
	'/methodology/',
	'/privacy/',
]

const dirs: string[] = []

afterEach(() => {
	while (dirs.length) {
		const dir = dirs.pop()
		if (dir) rmSync(dir, { recursive: true, force: true })
	}
})

function attr(html: string, attrName: string, valuePrefix?: string): string[] {
	const re = new RegExp(`${attrName}="([^"]*)"`, 'g')
	const values: string[] = []
	for (const match of html.matchAll(re)) {
		if (!valuePrefix || match[1].startsWith(valuePrefix) || match[1] === valuePrefix) {
			values.push(match[1])
		}
	}
	return values
}

describe('live route catalog', () => {
	it('lists every live public route exactly once', () => {
		const paths = LIVE_ROUTES.map((route) => route.path)
		expect(new Set(paths).size).toBe(paths.length)
		expect(LIVE_ROUTES).toHaveLength(REQUIRED_PATHS.length)
		for (const path of REQUIRED_PATHS) {
			expect(paths, path).toContain(path)
		}
	})

	it('keeps calculator and info titles off the PodParlor fallback', () => {
		for (const route of LIVE_ROUTES) {
			if (route.path === '/') {
				expect(route.title).toBe(FALLBACK_TITLE)
				continue
			}
			expect(route.title, route.path).not.toBe(FALLBACK_TITLE)
			expect(route.title, route.path).toContain('CougarCalc')
			expect(route.description.length, route.path).toBeGreaterThan(20)
		}
	})

	it('puts https://podparlor.com in PodParlor product-page descriptions', () => {
		const paths = [
			'/',
			'/apps/',
			'/apps/the-strip/',
			'/apps/the-decks/',
			'/apps/the-cut/',
			'/apps/the-roof/',
			'/podcast-editing/',
			'/about/',
		]
		for (const path of paths) {
			const route = LIVE_ROUTES.find((row) => row.path === path)
			expect(route?.description, path).toContain('https://podparlor.com')
		}
	})
})

describe('build-time HTML, sitemap, and 404', () => {
	it('writes per-route HTML with title, description, canonical, and social tags', () => {
		const outDir = mkdtempSync(join(tmpdir(), 'cougar-seo-'))
		dirs.push(outDir)
		writeFileSync(join(outDir, 'index.html'), SPA_HTML)
		const { files, sitemap } = writeSeoOutput(outDir)

		expect(files).toContain('404.html')
		expect(files).toHaveLength(LIVE_ROUTES.length + 1)

		for (const route of LIVE_ROUTES) {
			const html = readFileSync(join(outDir, htmlOutputPath(route.path)), 'utf8')
			expect(html, route.path).toContain('<div id="root"></div>')
			expect(html, route.path).toContain('<script type="module" src="/src/main.tsx"></script>')
			expect(html, route.path).toMatch(new RegExp(`<title>${escapeRe(route.title)}</title>`))
			expect(html, route.path).toContain(`<meta name="description" content="${escapeHtml(route.description)}" />`)
			if (route.path !== '/') {
				expect(html, route.path).not.toContain(`<title>${FALLBACK_TITLE}</title>`)
			}
			const canonical = canonicalUrl(route.path)
			expect(html, route.path).toContain(`<link rel="canonical" href="${canonical}" />`)
			expect(html, route.path).toContain('<meta property="og:site_name" content="CougarCalc" />')
			expect(html, route.path).toContain('<meta property="og:type" content="website" />')
			expect(html, route.path).toContain(`<meta property="og:title" content="${escapeHtml(route.title)}" />`)
			expect(html, route.path).toContain(`<meta property="og:description" content="${escapeHtml(route.description)}" />`)
			expect(html, route.path).toContain(`<meta property="og:url" content="${canonical}" />`)
			expect(html, route.path).toContain(`<meta property="og:image" content="${OG_IMAGE_URL}" />`)
			expect(html, route.path).toContain('<meta property="og:image:width" content="1200" />')
			expect(html, route.path).toContain('<meta property="og:image:height" content="630" />')
			expect(html, route.path).toContain('<meta name="twitter:card" content="summary_large_image" />')
			expect(html, route.path).toContain(`<meta name="twitter:title" content="${escapeHtml(route.title)}" />`)
			expect(html, route.path).toContain(`<meta name="twitter:description" content="${escapeHtml(route.description)}" />`)
			expect(html, route.path).toContain(`<meta name="twitter:image" content="${OG_IMAGE_URL}" />`)
			expect(html, route.path).not.toContain('name="robots"')
		}

		const notFound = readFileSync(join(outDir, '404.html'), 'utf8')
		expect(notFound).toContain(`<title>${NOT_FOUND_META.title}</title>`)
		expect(notFound).toContain('<meta name="robots" content="noindex" />')
		expect(notFound).toContain('<div id="root"></div>')
		expect(notFound).not.toContain('rel="canonical"')

		expect(sitemap).toBe(sitemapXml())
		const parsed = new DOMParser().parseFromString(sitemap, 'application/xml')
		expect(parsed.querySelector('parsererror')).toBeNull()
		expect(parsed.documentElement.tagName).toBe('urlset')
		const locs = [...parsed.querySelectorAll('loc')].map((node) => node.textContent)
		expect(locs).toEqual(liveSitemapUrls())
		expect(locs).toHaveLength(LIVE_ROUTES.length)
		expect(locs.every((loc) => loc?.startsWith(`${SITE_ORIGIN}`))).toBe(true)
		expect(locs).not.toContain(`${SITE_ORIGIN}/buy`)
		expect(locs).not.toContain(`${SITE_ORIGIN}/buy/`)
		expect(locs).not.toContain(`${SITE_ORIGIN}/buy/success`)
		expect(locs).not.toContain(`${SITE_ORIGIN}/apps/podcast-stripper`)
		expect(locs).not.toContain(`${SITE_ORIGIN}/apps/fixer-mixer`)
		expect(locs).not.toContain(`${SITE_ORIGIN}/apps/lil-leveler`)
		for (const redirect of LEGACY_REDIRECTS) {
			expect(locs).not.toContain(`${SITE_ORIGIN}${redirect.source}`)
		}
	})

	it('injects unique titles into a copy of the SPA shell', () => {
		const delay = LIVE_ROUTES.find((route) => route.path.endsWith('/speaker-delay/'))
		expect(delay).toBeTruthy()
		const html = injectRouteHead(SPA_HTML, delay!)
		expect(html).toContain('Speaker delay — CougarCalc')
		expect(html).not.toContain(`<title>${FALLBACK_TITLE}</title>`)
		expect(attr(html, 'href', SITE_ORIGIN)).toContain(`${SITE_ORIGIN}/audio-live-sound/speaker-delay/`)
	})
})

describe('og-image.png', () => {
	it('is a 1200×630 PNG in public/', () => {
		const png = readFileSync('public/og-image.png')
		expect(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true)
		expect(png.readUInt32BE(16)).toBe(1200)
		expect(png.readUInt32BE(20)).toBe(630)
	})
})

describe('robots.txt stays closed to crawlers', () => {
	it('keeps Disallow: / in public/robots.txt', () => {
		const robots = readFileSync('public/robots.txt', 'utf8')
		expect(robots).toContain('Disallow: /')
		expect(robots).toMatch(/User-agent:\s*\*/i)
	})
})

describe('vercel routing', () => {
	it('drops the SPA catch-all rewrite and adds 308s, trailingSlash, and security headers', () => {
		const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
			trailingSlash?: boolean
			rewrites?: { source: string; destination: string }[]
			redirects?: { source: string; destination: string; statusCode?: number }[]
			headers?: { source: string; headers: { key: string; value: string }[] }[]
		}
		expect(config.trailingSlash).toBe(true)
		expect(config.rewrites ?? []).toEqual([])
		const sources = (config.redirects ?? []).map((row) => row.source)
		expect(sources).toEqual(expect.arrayContaining(['/buy', '/buy/success', '/apps/podcast-stripper', '/apps/fixer-mixer', '/apps/lil-leveler']))
		expect((config.redirects ?? []).every((row) => row.statusCode === 308)).toBe(true)
		const global = (config.headers ?? []).find((row) => row.source === '/(.*)')
		const headerMap = Object.fromEntries((global?.headers ?? []).map((h) => [h.key, h.value]))
		expect(headerMap['X-Content-Type-Options']).toBe('nosniff')
		expect(headerMap['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
		expect(headerMap['X-Frame-Options']).toBe('DENY')
		expect(headerMap['Permissions-Policy']).toBe('camera=(), microphone=(), geolocation=()')
		const sitemapHeader = (config.headers ?? []).find((row) => row.source === '/sitemap.xml')
		expect(sitemapHeader?.headers.some((h) => h.key === 'Content-Type' && h.value.startsWith('application/xml'))).toBe(true)
	})
})

function escapeRe(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
