import {
	canonicalUrl,
	OG_IMAGE_HEIGHT,
	OG_IMAGE_URL,
	OG_IMAGE_WIDTH,
	OG_SITE_NAME,
	OG_TYPE,
	TWITTER_CARD,
	type RouteMeta,
} from './routes.ts';

const SEO_ATTR = 'data-cougar-seo';

function clearManaged() {
	document.head.querySelectorAll(`[${SEO_ATTR}]`).forEach((node) => node.remove());
}

function appendMeta(attrs: Record<string, string>) {
	const el = document.createElement('meta');
	for (const [key, value] of Object.entries(attrs)) {
		el.setAttribute(key, value);
	}
	el.setAttribute(SEO_ATTR, '');
	document.head.appendChild(el);
}

function appendLink(rel: string, href: string) {
	const el = document.createElement('link');
	el.setAttribute('rel', rel);
	el.setAttribute('href', href);
	el.setAttribute(SEO_ATTR, '');
	document.head.appendChild(el);
}

export function applyDocumentHead(meta: RouteMeta) {
	document.title = meta.title;

	let description = document.head.querySelector('meta[name="description"]') as HTMLMetaElement | null;
	if (!description) {
		description = document.createElement('meta');
		description.setAttribute('name', 'description');
		document.head.appendChild(description);
	}
	description.setAttribute('content', meta.description);

	clearManaged();

	if (meta.noindex) {
		appendMeta({ name: 'robots', content: 'noindex' });
		return;
	}

	const url = canonicalUrl(meta.path);
	appendLink('canonical', url);
	appendMeta({ property: 'og:site_name', content: OG_SITE_NAME });
	appendMeta({ property: 'og:type', content: OG_TYPE });
	appendMeta({ property: 'og:title', content: meta.title });
	appendMeta({ property: 'og:description', content: meta.description });
	appendMeta({ property: 'og:url', content: url });
	appendMeta({ property: 'og:image', content: OG_IMAGE_URL });
	appendMeta({ property: 'og:image:width', content: String(OG_IMAGE_WIDTH) });
	appendMeta({ property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) });
	appendMeta({ name: 'twitter:card', content: TWITTER_CARD });
	appendMeta({ name: 'twitter:title', content: meta.title });
	appendMeta({ name: 'twitter:description', content: meta.description });
	appendMeta({ name: 'twitter:image', content: OG_IMAGE_URL });
}
