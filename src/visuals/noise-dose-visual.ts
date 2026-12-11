import { formatDb, formatFixed } from '../calcs/format.ts'
import type { CriterionResult, NoiseDoseSuccess } from '../calcs/noise-dose.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

function criterionBit(c: CriterionResult): string {
	const twa = finite(c.twa) ? ` TWA ${formatDb(c.twa)} dBA.` : ''
	return `${c.name} ${formatFixed(c.dosePct, 1)}% (Lc ${formatFixed(c.lc, 0)} / q ${formatFixed(c.q, 0)}).${twa}`
}

function gauge(
	svg: SVGSVGElement,
	opts: {
		y: number
		name: string
		exchange: string
		dosePct: number
		over: boolean
		barAttr: string
		doseAttr: string
		limitAttr: string
		captionAttr: string
	},
): void {
	const barX = 48
	const barW = 432
	const barH = 22
	const limitX = barX + barW + 16
	const fillW = clamp((opts.dosePct / 100) * barW, 0, barW)
	const stroke = opts.over ? 'var(--on)' : 'var(--accent)'

	svg.append(
		svgEl(
			'text',
			{
				x: barX,
				y: opts.y - 18,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				[opts.captionAttr]: '',
			},
			opts.name,
		),
		svgEl(
			'text',
			{
				x: barX + barW,
				y: opts.y - 18,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'end',
			},
			opts.exchange,
		),
		svgEl('rect', {
			x: barX,
			y: opts.y,
			width: barW,
			height: barH,
			rx: 3,
			fill: 'var(--surface)',
			stroke: 'var(--border)',
			'stroke-width': 1.25,
			[opts.barAttr]: '',
		}),
	)
	if (fillW > 0) {
		svg.append(
			svgEl('rect', {
				x: barX,
				y: opts.y,
				width: fillW,
				height: barH,
				rx: 3,
				fill: 'var(--surface)',
				stroke: stroke,
				'stroke-width': 1.6,
			}),
		)
	}
	svg.append(
		svgEl('line', {
			x1: barX + barW,
			y1: opts.y - 4,
			x2: barX + barW,
			y2: opts.y + barH + 4,
			stroke: 'var(--on)',
			'stroke-width': 1.5,
			'data-visual-limit-tick': '',
		}),
		svgEl(
			'text',
			{
				x: limitX,
				y: opts.y + 16,
				fill: 'var(--on)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				[opts.limitAttr]: '',
			},
			'100%',
		),
		svgEl(
			'text',
			{
				x: barX,
				y: opts.y + barH + 24,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				[opts.doseAttr]: '',
			},
			`${formatFixed(opts.dosePct, 1)}%`,
		),
	)
}

export function noiseDoseSvg(result: NoiseDoseSuccess): SVGSVGElement {
	const W = 640
	const H = 292
	const nioshText = formatFixed(result.niosh.dosePct, 1)
	const label = `Noise dose gauge. ${criterionBit(result.niosh)} ${criterionBit(result.osha)} Limit 100%. Educational only, not a dosimeter.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Noise dose', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 226,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
		svgEl(
			'text',
			{
				x: 36,
				y: 74,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'letter-spacing': '0.08em',
			},
			'DOSE',
		),
	)

	gauge(svg, {
		y: 118,
		name: result.niosh.name,
		exchange: `Lc ${formatFixed(result.niosh.lc, 0)} / q ${formatFixed(result.niosh.q, 0)}`,
		dosePct: result.niosh.dosePct,
		over: result.niosh.dosePct >= 100,
		barAttr: 'data-visual-niosh-bar',
		doseAttr: 'data-visual-niosh',
		limitAttr: 'data-visual-niosh-limit',
		captionAttr: 'data-visual-niosh-caption',
	})
	gauge(svg, {
		y: 204,
		name: result.osha.name,
		exchange: `Lc ${formatFixed(result.osha.lc, 0)} / q ${formatFixed(result.osha.q, 0)}`,
		dosePct: result.osha.dosePct,
		over: result.osha.dosePct >= 100,
		barAttr: 'data-visual-osha-bar',
		doseAttr: 'data-visual-osha',
		limitAttr: 'data-visual-osha-limit',
		captionAttr: 'data-visual-osha-caption',
	})

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: 28,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 26,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-primary': '',
			},
			`${nioshText} % NIOSH`,
		),
		svgEl(
			'text',
			{
				x: W / 2,
				y: 46,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 13,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			'Educational NIOSH dose — not compliance',
		),
	)

	return svg
}

export function renderNoiseDoseVisual(form: HTMLFormElement, result: NoiseDoseSuccess | null): void {
	if (
		!result ||
		!finite(result.niosh.dosePct) ||
		!finite(result.osha.dosePct) ||
		!finite(result.niosh.lc) ||
		!finite(result.osha.lc)
	) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, noiseDoseSvg(result))
}
