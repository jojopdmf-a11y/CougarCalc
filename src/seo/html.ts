import {
	canonicalUrl,
	htmlOutputPath,
	liveSitemapUrls,
	OG_IMAGE_HEIGHT,
	OG_IMAGE_URL,
	OG_IMAGE_WIDTH,
	OG_SITE_NAME,
	OG_TYPE,
	TWITTER_CARD,
	type RouteMeta,
} from './routes.ts';

const SEO_START = '<!-- cougar-seo -->';
const SEO_END = '<!-- /cougar-seo -->';

export function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export function seoTagBlock(meta: RouteMeta): string {
	const tags: string[] = [
		`<title>${escapeHtml(meta.title)}</title>`,
		`<meta name="description" content="${escapeHtml(meta.description)}" />`,
	];
	if (meta.noindex) {
		tags.push('<meta name="robots" content="noindex" />');
	} else {
		const url = canonicalUrl(meta.path);
		tags.push(
			`<link rel="canonical" href="${escapeHtml(url)}" />`,
			`<meta property="og:site_name" content="${escapeHtml(OG_SITE_NAME)}" />`,
			`<meta property="og:type" content="${escapeHtml(OG_TYPE)}" />`,
			`<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
			`<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
			`<meta property="og:url" content="${escapeHtml(url)}" />`,
			`<meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}" />`,
			`<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
			`<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
			`<meta name="twitter:card" content="${escapeHtml(TWITTER_CARD)}" />`,
			`<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
			`<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
			`<meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}" />`,
		);
	}
	return `${SEO_START}\n    ${tags.join('\n    ')}\n    ${SEO_END}`;
}

export function injectRouteHead(html: string, meta: RouteMeta): string {
	let next = html.replace(new RegExp(`${SEO_START}[\\s\\S]*?${SEO_END}\\n?`, 'g'), '');
	next = next.replace(/<title>[\s\S]*?<\/title>\s*/i, '');
	next = next.replace(/<meta\s+name=["']description["'][\s\S]*?>\s*/i, '');
	next = next.replace(/<link\s+rel=["']canonical["'][\s\S]*?>\s*/i, '');
	next = next.replace(/<meta\s+name=["']robots["'][\s\S]*?>\s*/i, '');
	const block = `    ${seoTagBlock(meta)}\n`;
	if (/<meta name="viewport"[\s\S]*?>/i.test(next)) {
		next = next.replace(/(<meta name="viewport"[\s\S]*?>)/i, `$1\n${block}`);
	} else {
		next = next.replace(/<\/head>/i, `${block}  </head>`);
	}
	return next;
}

export function sitemapXml(): string {
	const urls = liveSitemapUrls()
		.map(
			(loc) => `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n  </url>`,
		)
		.join('\n');
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function routeFileName(meta: RouteMeta): string {
	return htmlOutputPath(meta.path);
}
