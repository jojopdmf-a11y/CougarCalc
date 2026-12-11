import { formatInches, formatMm } from '../calcs/format.ts'
import { tetDistanceFromNut } from '../calcs/fret-position.ts'
import type { ScaleCompareSuccess, ScaleUnit } from '../calcs/scale-compare.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function formatLen(value: number, unit: ScaleUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

const FRET_MARKS = 12
const MAX_RATIO = 2.2

function board(
	svg: SVGSVGElement,
	opts: {
		y: number
		h: number
		x: number
		w: number
		scale: number
		name: string
		nameFill: string
		accent: boolean
	},
): void {
	const { y, h, x, w, scale, name, nameFill, accent } = opts
	svg.append(
		svgEl('rect', {
			x,
			y,
			width: w,
			height: h,
			rx: 3,
			fill: 'var(--surface)',
			stroke: accent ? 'var(--accent)' : 'var(--border)',
			'stroke-width': accent ? 1.6 : 1.25,
		}),
	)

	const inset = 7
	for (let i = 0; i < 6; i++) {
		const sy = y + inset + ((h - inset * 2) * i) / 5
		svg.append(
			svgEl('line', {
				x1: x,
				y1: sy,
				x2: x + w,
				y2: sy,
				stroke: 'var(--text-muted)',
				'stroke-width': i === 0 || i === 5 ? 1 : 0.65,
				'stroke-opacity': 0.4,
			}),
		)
	}

	svg.append(
		svgEl('line', {
			x1: x,
			y1: y - 1,
			x2: x,
			y2: y + h + 1,
			stroke: 'var(--text)',
			'stroke-width': 4,
			'stroke-linecap': 'square',
		}),
		svgEl('line', {
			x1: x + w,
			y1: y,
			x2: x + w,
			y2: y + h,
			stroke: 'var(--text-muted)',
			'stroke-width': 2.6,
		}),
	)

	if (Number.isFinite(scale) && scale > 0) {
		for (let fret = 1; fret <= FRET_MARKS; fret++) {
			const d = tetDistanceFromNut(scale, fret)
			if (!Number.isFinite(d)) continue
			const fx = x + (d / scale) * w
			const twelfth = fret === 12
			svg.append(
				svgEl('line', {
					x1: fx,
					y1: y,
					x2: fx,
					y2: y + h,
					stroke: twelfth ? 'var(--on)' : 'var(--text)',
					'stroke-width': twelfth ? 2.2 : 1,
					'stroke-opacity': twelfth ? 1 : 0.7,
				}),
			)
		}
	}

	svg.append(
		svgEl(
			'text',
			{
				x: x + w,
				y: y - 8,
				fill: nameFill,
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'end',
			},
			name,
		),
	)
}

export function scaleCompareSvg(result: ScaleCompareSuccess): SVGSVGElement {
	const W = 720
	const H = 268
	const unit = result.unit
	const actualText = formatLen(result.sActual, unit)
	const published = result.compare != null && Number.isFinite(result.compare.delta)
		? result.sActual - result.compare.delta
		: null
	const publishedText = published != null && Number.isFinite(published) ? formatLen(published, unit) : ''
	const compareName = result.compare?.label ?? ''
	const label =
		publishedText && compareName
			? `Scale length compare. Measured ${actualText} ${unit}. Published ${compareName} ${publishedText} ${unit}.`
			: `Scale length compare. Measured ${actualText} ${unit}.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Scale length compare', label),
	)

	const padL = 48
	const padR = 28
	const fullW = W - padL - padR
	const a = Number.isFinite(result.sActual) && result.sActual > 0 ? result.sActual : 1
	const b = published != null && Number.isFinite(published) && published > 0 ? published : a
	const maxS = Math.max(a, b)
	const minS = Math.min(a, b)
	const ratio = maxS / Math.max(minS, maxS * 1e-6)
	const clamped = Math.min(Math.max(ratio, 1), MAX_RATIO)
	const longW = fullW
	const shortW = fullW / clamped
	const aW = a >= b ? longW : shortW
	const bW = b >= a ? longW : shortW

	svg.append(
		svgEl(
			'text',
			{
				x: padL,
				y: 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
			},
			'Nut',
		),
		svgEl(
			'text',
			{
				x: padL + fullW,
				y: 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'end',
			},
			'Saddle',
		),
	)

	board(svg, {
		y: 44,
		h: 64,
		x: padL,
		w: aW,
		scale: a,
		name: `Measured ${actualText} ${unit}`,
		nameFill: 'var(--accent)',
		accent: true,
	})

	if (published != null && publishedText) {
		const shortLabel = compareName.length > 42 ? `${compareName.slice(0, 40)}…` : compareName
		board(svg, {
			y: 140,
			h: 64,
			x: padL,
			w: bW,
			scale: b,
			name: `${shortLabel}  ${publishedText} ${unit}`,
			nameFill: 'var(--text-muted)',
			accent: false,
		})
	}

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: H - 14,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 18,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-primary': '',
			},
			`${actualText} ${unit}`,
		),
	)

	return svg
}

export function renderScaleCompareVisual(form: HTMLFormElement, result: ScaleCompareSuccess | null): void {
	if (!result || !Number.isFinite(result.sActual) || result.sActual <= 0) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, scaleCompareSvg(result))
}
