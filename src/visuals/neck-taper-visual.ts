import { formatInches, formatMm } from '../calcs/format.ts'
import type { NeckTaperSuccess, TaperUnit } from '../calcs/neck-taper.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function formatLen(value: number, unit: TaperUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

export type NeckTaperLayout = {
	x1: number
	w1: number
	x2: number
	w2: number
	x: number
}

export function neckTaperSvg(result: NeckTaperSuccess, layout: NeckTaperLayout): SVGSVGElement {
	const W = 640
	const H = 240
	const unit = result.unit
	const widthText = `${formatLen(result.width, unit)} ${unit}`
	const w1Text = `${formatLen(layout.w1, unit)} ${unit}`
	const w2Text = `${formatLen(layout.w2, unit)} ${unit}`
	const label = `Neck taper, top view from nut to 12th fret / heel. Width at query ${widthText}. Nut ${w1Text}, far station ${w2Text}.`

	const left = 72
	const right = 568
	const span = right - left
	const midY = 128
	const w1 = Number.isFinite(layout.w1) && layout.w1 > 0 ? layout.w1 : 1
	const w2 = Number.isFinite(layout.w2) && layout.w2 > 0 ? layout.w2 : 1
	const maxW = Math.max(w1, w2)
	const minW = Math.min(w1, w2)
	const ratio = maxW / Math.max(minW, maxW * 1e-6)
	const clamped = Math.min(Math.max(ratio, 1), 2.4)
	const maxHalf = 52
	const minHalf = maxHalf / clamped
	const half1 = w1 >= w2 ? maxHalf : minHalf
	const half2 = w2 >= w1 ? maxHalf : minHalf

	let t = 0.5
	if (Number.isFinite(layout.x1) && Number.isFinite(layout.x2) && layout.x1 !== layout.x2 && Number.isFinite(layout.x)) {
		t = (layout.x - layout.x1) / (layout.x2 - layout.x1)
	} else if (Number.isFinite(result.t)) {
		t = result.t
	}
	const tDraw = Math.min(Math.max(t, 0), 1)
	const qx = left + span * tDraw
	const qHalf = half1 + (half2 - half1) * tDraw

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Neck taper', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 16,
			width: 608,
			height: 208,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
		svgEl(
			'text',
			{
				x: 36,
				y: 40,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
			},
			'TOP VIEW',
		),
		svgEl(
			'polygon',
			{
				points: `${left},${midY - half1} ${right},${midY - half2} ${right},${midY + half2} ${left},${midY + half1}`,
				fill: 'var(--surface)',
				stroke: 'var(--accent)',
				'stroke-width': 1.7,
			},
		),
		svgEl('line', {
			x1: left,
			y1: midY - half1 - 2,
			x2: left,
			y2: midY + half1 + 2,
			stroke: 'var(--text)',
			'stroke-width': 5,
			'stroke-linecap': 'square',
		}),
		svgEl('line', {
			x1: right,
			y1: midY - half2,
			x2: right,
			y2: midY + half2,
			stroke: 'var(--text-muted)',
			'stroke-width': 3,
		}),
	)

	svg.append(
		svgEl('line', {
			x1: qx,
			y1: midY - qHalf,
			x2: qx,
			y2: midY + qHalf,
			stroke: 'var(--on)',
			'stroke-width': 2,
		}),
		svgEl('line', {
			x1: qx - 6,
			y1: midY - qHalf,
			x2: qx + 6,
			y2: midY - qHalf,
			stroke: 'var(--on)',
			'stroke-width': 1.3,
		}),
		svgEl('line', {
			x1: qx - 6,
			y1: midY + qHalf,
			x2: qx + 6,
			y2: midY + qHalf,
			stroke: 'var(--on)',
			'stroke-width': 1.3,
		}),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: left,
				y: 58,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'text-anchor': 'middle',
			},
			'Nut',
		),
		svgEl(
			'text',
			{
				x: right,
				y: 58,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'text-anchor': 'middle',
			},
			'12th / heel',
		),
		svgEl(
			'text',
			{
				x: left,
				y: midY + half1 + 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'middle',
				'data-visual-w1': '',
			},
			w1Text,
		),
		svgEl(
			'text',
			{
				x: right,
				y: midY + half2 + 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'middle',
				'data-visual-w2': '',
			},
			w2Text,
		),
		svgEl(
			'text',
			{
				x: qx,
				y: midY - qHalf - 12,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-primary': '',
			},
			widthText,
		),
	)

	return svg
}

export function renderNeckTaperVisual(
	form: HTMLFormElement,
	result: NeckTaperSuccess | null,
	layout?: NeckTaperLayout,
): void {
	if (!result || !Number.isFinite(result.width) || !layout) {
		showToolVisualEmpty(form)
		return
	}
	if (![layout.x1, layout.w1, layout.x2, layout.w2, layout.x].every((n) => Number.isFinite(n))) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, neckTaperSvg(result, layout))
}
