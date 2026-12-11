import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { injectRouteHead, routeFileName, sitemapXml } from './html.ts';
import { LIVE_ROUTES, NOT_FOUND_META } from './routes.ts';

export function writeSeoOutput(outDir: string, templateHtml?: string): { files: string[]; sitemap: string } {
	const html = templateHtml ?? readFileSync(join(outDir, 'index.html'), 'utf8');
	const files: string[] = [];

	for (const route of LIVE_ROUTES) {
		const relative = routeFileName(route);
		const target = join(outDir, relative);
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, injectRouteHead(html, route));
		files.push(relative);
	}

	const notFoundRelative = '404.html';
	writeFileSync(join(outDir, notFoundRelative), injectRouteHead(html, NOT_FOUND_META));
	files.push(notFoundRelative);

	const sitemap = sitemapXml();
	writeFileSync(join(outDir, 'sitemap.xml'), sitemap);
	return { files, sitemap };
}
