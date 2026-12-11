import { formatFixed, formatInches, formatMm } from '../calcs/format.ts'
import type { SaddleSuccess, SaddleUnit } from '../calcs/saddle-compensation.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function formatLen(value: number, unit: SaddleUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

function directionCopy(result: SaddleSuccess): string {
	if (result.direction === 'away-from-nut') return 'Move saddle away from the nut'
	if (result.direction === 'toward-nut') return 'Move saddle toward the nut'
	return 'No displacement'
}

export function saddleCompensationSvg(result: SaddleSuccess): SVGSVGElement {
	const W = 640
	const H = 268
	const unit = result.unit
	const dText = formatLen(result.displacement, unit)
	const nText = formatFixed(result.n, 4)
	const dir = directionCopy(result)
	const label = `Saddle compensation. Theoretical scale line and compensated offset ${dText} ${unit}. n = ${nText}. ${dir}.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Saddle compensation', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 200,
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
			'SADDLE AREA',
		),
	)

	const boardY = 92
	const boardH = 56
	const boardX = 48
	const scaleX = 420
	const boardW = scaleX - boardX
	const mag = clamp(Math.abs(result.displacement) * 180, 18, 48)
	const signed = result.displacement === 0 ? 0 : result.displacement > 0 ? mag : -mag
	const saddleX = clamp(scaleX + signed, 360, 560)

	svg.append(
		svgEl('rect', {
			x: boardX,
			y: boardY,
			width: boardW,
			height: boardH,
			rx: 3,
			fill: 'var(--surface)',
			stroke: 'var(--border)',
			'stroke-width': 1.25,
		}),
		svgEl('line', {
			x1: boardX,
			y1: boardY + boardH / 2,
			x2: saddleX,
			y2: boardY + boardH / 2,
			stroke: 'var(--accent)',
			'stroke-width': 2.2,
			'stroke-linecap': 'round',
		}),
		svgEl('line', {
			x1: scaleX,
			y1: boardY - 8,
			x2: scaleX,
			y2: boardY + boardH,
			stroke: 'var(--on)',
			'stroke-width': 1.7,
			'stroke-dasharray': '4 4',
			'data-visual-scale-line': '',
		}),
		svgEl('rect', {
			x: saddleX - 7,
			y: boardY - 10,
			width: 14,
			height: boardH + 20,
			rx: 2,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.6,
			'data-visual-saddle': '',
		}),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: boardX,
				y: boardY + boardH + 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
			},
			'Nut',
		),
		svgEl(
			'text',
			{
				x: scaleX - 16,
				y: boardY + boardH + 22,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'end',
				'data-visual-scale-caption': '',
			},
			'Scale',
		),
		svgEl(
			'text',
			{
				x: signed >= 0 ? saddleX + 18 : saddleX - 18,
				y: boardY - 20,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': signed >= 0 ? 'start' : 'end',
				'data-visual-saddle-caption': '',
			},
			'Saddle',
		),
	)

	const dimY = 204
	const dimLeft = Math.min(scaleX, saddleX)
	const dimRight = Math.max(scaleX, saddleX)
	svg.append(
		svgEl('line', {
			x1: dimLeft,
			y1: dimY,
			x2: dimRight,
			y2: dimY,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: dimLeft,
			y1: dimY - 7,
			x2: dimLeft,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: dimRight,
			y1: dimY - 7,
			x2: dimRight,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl(
			'text',
			{
				x: (dimLeft + dimRight) / 2,
				y: dimY + 24,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 14,
				'text-anchor': 'middle',
				'data-visual-offset': '',
			},
			`${dText} ${unit}`,
		),
	)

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
			`${dText} ${unit}`,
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
			dir,
		),
	)

	return svg
}

export function renderSaddleCompensationVisual(form: HTMLFormElement, result: SaddleSuccess | null): void {
	if (!result || !finite(result.displacement) || !finite(result.n)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, saddleCompensationSvg(result))
}
