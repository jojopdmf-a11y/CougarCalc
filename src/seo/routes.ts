/**
 * Single source of truth for live public-route metadata.
 * Build-time HTML, sitemap.xml, and client-side <head> updates all read this.
 */

import {
	AUDIO_CATEGORY,
	AUDIO_TOOLS,
	GUITAR_CATEGORY,
	GUITAR_TOOLS,
} from '../data/catalog.ts';
import { PODPARLOR_SITE, rooms } from '../podparlor.ts';
import {
	AUDIO_HUB_DESCRIPTION,
	DELAY_LEDE,
	DELAY_TITLE,
	GAIN_STAGING_LEDE,
	GAIN_STAGING_TITLE,
	MAX_SPL_LEDE,
	MAX_SPL_TITLE,
	SITE_NAME,
} from '../site.ts';

export const SITE_ORIGIN = 'https://www.cougarcalc.com';
export const OG_IMAGE_PATH = '/og-image.png';
export const OG_IMAGE_URL = `${SITE_ORIGIN}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_SITE_NAME = SITE_NAME;
export const OG_TYPE = 'website';
export const TWITTER_CARD = 'summary_large_image';
export const FALLBACK_TITLE = 'CougarCalc — PodParlor';

export type RouteMeta = {
	/** Canonical pathname. `/` or a trailing-slash directory path. */
	path: string;
	title: string;
	description: string;
	noindex?: boolean;
};

const GUITAR_HUB_DESCRIPTION = 'Guitar-building calculators. Twelve tools.';

const TOOL_DESCRIPTIONS: Record<string, string> = {
	'speaker-delay': DELAY_LEDE,
	'max-spl': MAX_SPL_LEDE,
	'gain-staging-dbu-dbfs': GAIN_STAGING_LEDE,
	'wireless-antenna-spacing':
		'RF wavelength and a ¼λ diversity starting spacing. Coax loss is optional and only at the cited Belden 9913 figure.',
	'speaker-cable-loss':
		'Speaker-level copper loop from cited 12 AWG DCR or a custom Ω/kft. Voltage ratio and both loss percentages. Not 70 V and not NEC.',
	'phantom-power-budget':
		'Sum of milliamps times count. If you leave the supply budget empty, it stays empty.',
	'show-latency':
		'Series stage times, samples-to-milliseconds, optional air path. Dante hops are table rows, not an interpolated law.',
	'speaker-impedance':
		'Series, parallel, and bridged Z_ch = Z_load/2. Optional speakON voltage. No mains. No 2×/4× power claims.',
	'cardioid-sub-array':
		'λ/4 physical spacing and rear-sub delay with inverted polarity. Not a branded cardioid preset.',
	'70v-tap': 'Constant-voltage taps for BGM, paging, and under-balcony only. Fire-alarm standards are refused.',
	'noise-dose':
		'Educational NIOSH and OSHA dose from dBA and time. Not a dosimeter. Not compliance. The NIOSH 98-126 PDF is not quoted here.',
	'sub-main-crossover-delay':
		'Geometric path difference between sub and main. Delay the earlier path. Air c is 331.3 + 0.606×T_C (343.42 m/s at 20 °C). Not SubAligner.',
	'fret-position-calculator':
		'Nut-to-fret distances for any scale length in 12-TET. Verify d(12) = S/2 before you saw.',
	'string-tension-calculator':
		'Tension from unit weight, scale, and frequency. Fail closed if UW or Item# is missing. No max-safe T.',
	'nut-spacing-slot-width':
		'Centers from half-gauges plus equal remaining gap between string edges. E-to-E is outer centers.',
	'action-worksheet':
		'Bass and treble string height at a named fret. Electric 17th figures are by radius from the Fender support guide — not hard rules.',
	'pickup-pole-spacing':
		'Compare measured E-to-E at the pickup to Duncan 1.930 in / 2.070 in. Bridge over 2 in suggests Trembucker.',
	'bridge-placement':
		'Break length ≈ S. Speaking length ≈ S + compensation along the string path, not the centerline.',
	'scale-length-compare':
		'Double the nut-to-12th distance. Compare only to cited published lengths. 25.500 in is not 650 mm.',
	'saddle-compensation':
		'Mottola n = 12 + e/100 and displacement d from 12th-fret cents error. Negative e if the note is flat.',
	'string-set-tension': 'Per-string T from the tension formula; total is the sum. Never a neck-safe badge.',
	'nut-height-first-fret':
		'Measured nut-slot height against a labeled shop source. Method is required. Not a Fender factory spec.',
	'fretboard-radius-sagitta':
		'Sagitta from radius, radius from sagitta, or conical Hartstein/Mottola Rx. Warmoth pairs are not invented.',
	'neck-taper-width':
		'Width at x from two measured stations. Linear only. Fender 1st/12th tables are depth, not width.',
};

const TOOL_TITLES: Record<string, string> = {
	'speaker-delay': DELAY_TITLE,
	'max-spl': MAX_SPL_TITLE,
	'gain-staging-dbu-dbfs': GAIN_STAGING_TITLE,
};

export function withSiteName(title: string): string {
	return title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;
}

function toolMeta(href: string, slug: string, fallbackTitle: string): RouteMeta {
	const description = TOOL_DESCRIPTIONS[slug];
	if (!description) {
		throw new Error(`Missing SEO description for tool slug ${slug}`);
	}
	return {
		path: href,
		title: withSiteName(TOOL_TITLES[slug] ?? fallbackTitle),
		description,
	};
}

function roomTitle(word: string): string {
	return withSiteName(`The${word}`);
}

export const HOME_META: RouteMeta = {
	path: '/',
	title: FALLBACK_TITLE,
	description:
		`CougarCalc — PodParlor (${PODPARLOR_SITE}), local Mac podcast apps and free calculators for guitar builders and live sound.`,
};

export const NOT_FOUND_META: RouteMeta = {
	path: '/404.html',
	title: withSiteName('Page not found'),
	description: 'This URL is not a CougarCalc page.',
	noindex: true,
};

/** Legacy aliases and retired checkout URLs. Not in the sitemap. */
export const LEGACY_REDIRECTS: { source: string; destination: string }[] = [
	{ source: '/apps/podcast-stripper', destination: '/apps/the-strip/' },
	{ source: '/apps/podcast-stripper/', destination: '/apps/the-strip/' },
	{ source: '/apps/fixer-mixer', destination: '/apps/the-decks/' },
	{ source: '/apps/fixer-mixer/', destination: '/apps/the-decks/' },
	{ source: '/apps/lil-leveler', destination: '/apps/the-roof/' },
	{ source: '/apps/lil-leveler/', destination: '/apps/the-roof/' },
	{ source: '/buy', destination: '/apps/' },
	{ source: '/buy/', destination: '/apps/' },
	{ source: '/buy/success', destination: '/apps/' },
	{ source: '/buy/success/', destination: '/apps/' },
];

export const LIVE_ROUTES: RouteMeta[] = [
	HOME_META,
	{
		path: '/apps/',
		title: withSiteName('PodParlor'),
		description:
			`PodParlor is a suite of native macOS 14+ apps for Apple Silicon. The Lounge is the hub. Four rooms run locally on your Mac. Coming soon. Visit ${PODPARLOR_SITE}.`,
	},
	...rooms.map((room) => ({
		path: `${room.path.endsWith('/') ? room.path : `${room.path}/`}`,
		title: roomTitle(room.word),
		description: `${room.job} A room in PodParlor, native macOS 14+ apps for Apple Silicon. Coming soon. Visit ${PODPARLOR_SITE}.`,
	})),
	{
		path: '/tools/',
		title: withSiteName('Free tools'),
		description:
			'Indexes for audio / live sound and guitar building. Twenty-four free browser calculators plus a 3D guitar visualizer preview.',
	},
	{
		path: AUDIO_CATEGORY.href,
		title: withSiteName(`${AUDIO_CATEGORY.title} calculators`),
		description: AUDIO_HUB_DESCRIPTION,
	},
	{
		path: GUITAR_CATEGORY.href,
		title: withSiteName(`${GUITAR_CATEGORY.title} calculators`),
		description: GUITAR_HUB_DESCRIPTION,
	},
	{
		path: '/guitar-building/visualizer/',
		title: withSiteName('3D electric guitar visualizer'),
		description:
			'In-browser 3D electric guitar viewer. Preview. Not one of the 24 calculators.',
	},
	...AUDIO_TOOLS.filter((t) => t.built).map((t) => toolMeta(t.href, t.slug, t.title)),
	...GUITAR_TOOLS.filter((t) => t.built).map((t) => toolMeta(t.href, t.slug, t.title)),
	{
		path: '/podcast-editing/',
		title: withSiteName('Podcast editing'),
		description:
			`Hands-on podcast editing and strip-and-remix audio rescue, powered by PodParlor (${PODPARLOR_SITE}). Per-episode pricing by raw recording length, including a free 2-minute rescue sample check.`,
	},
	{
		path: '/about/',
		title: withSiteName('About'),
		description:
			`CougarCalc is a focused toolbox of free browser-based calculators for audio and live-sound engineers and guitar builders, alongside PodParlor (${PODPARLOR_SITE}) local Mac podcast apps.`,
	},
	{
		path: '/methodology/',
		title: withSiteName('Methodology'),
		description:
			'CougarCalc tools use published acoustic, audio, and luthier formulas, with worked examples, explicit units and rounding, cited primary sources, and educational disclaimers.',
	},
	{
		path: '/privacy/',
		title: withSiteName('Privacy'),
		description:
			'CougarCalc does not load analytics or tracking cookies. Calculator math runs in your browser. Emails to hello@cougarcalc.com are used only to respond.',
	},
];

const LIVE_BY_PATH = new Map(LIVE_ROUTES.map((route) => [route.path, route]));
const REDIRECT_SOURCES = new Set(LEGACY_REDIRECTS.map((r) => r.source));

export function canonicalUrl(path: string): string {
	if (path === '/') return `${SITE_ORIGIN}/`;
	const normalized = normalizePath(path);
	return `${SITE_ORIGIN}${normalized}`;
}

/** Directory paths get a trailing slash. `/` stays `/`. File-like paths are unchanged. */
export function normalizePath(pathname: string): string {
	if (pathname === '/' || pathname === '') return '/';
	if (pathname.includes('.') && !pathname.endsWith('/')) return pathname;
	return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function routeByPath(pathname: string): RouteMeta | undefined {
	const exact = LIVE_BY_PATH.get(pathname);
	if (exact) return exact;
	return LIVE_BY_PATH.get(normalizePath(pathname));
}

export function isLegacyRedirectPath(pathname: string): boolean {
	return REDIRECT_SOURCES.has(pathname);
}

export function htmlOutputPath(pathname: string): string {
	if (pathname === '/') return 'index.html';
	const trimmed = pathname.replace(/^\//, '').replace(/\/$/, '');
	return `${trimmed}/index.html`;
}

export function liveSitemapUrls(): string[] {
	return LIVE_ROUTES.map((route) => canonicalUrl(route.path));
}
