import { formatFixed, formatLbf } from '../calcs/format.ts'
import type { TensionSuccess } from '../calcs/string-tension.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

export function stringTensionSvg(result: TensionSuccess): SVGSVGElement {
	const W = 640
	const H = 248
	const tensionText = formatLbf(result.tensionLbf)
	const scaleText = formatFixed(result.scale_in, 3)
	const item = result.item ? ` Item# ${result.item}.` : ''
	const label = `String tension. Scale ${scaleText} in. ${tensionText} lbf.${item}`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('String tension', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 180,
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
			'NUT TO SADDLE',
		),
	)

	const nutX = 88
	const saddleX = 552
	const stringY = 128

	svg.append(
		svgEl('rect', {
			x: nutX - 10,
			y: stringY - 36,
			width: 14,
			height: 72,
			rx: 2,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.5,
			'data-visual-nut': '',
		}),
		svgEl('rect', {
			x: saddleX - 4,
			y: stringY - 28,
			width: 18,
			height: 56,
			rx: 2,
			fill: 'var(--surface)',
			stroke: 'var(--on)',
			'stroke-width': 1.5,
			'data-visual-saddle': '',
		}),
		svgEl('line', {
			x1: nutX + 4,
			y1: stringY,
			x2: saddleX - 4,
			y2: stringY,
			stroke: 'var(--accent)',
			'stroke-width': 2.4,
			'stroke-linecap': 'round',
		}),
		svgEl(
			'text',
			{
				x: nutX - 22,
				y: stringY - 22,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'end',
			},
			'Nut',
		),
		svgEl(
			'text',
			{
				x: saddleX + 28,
				y: stringY - 22,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
			},
			'Saddle',
		),
	)

	const dimY = 178
	svg.append(
		svgEl('line', {
			x1: nutX,
			y1: dimY,
			x2: saddleX,
			y2: dimY,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: nutX,
			y1: dimY - 7,
			x2: nutX,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: saddleX,
			y1: dimY - 7,
			x2: saddleX,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl(
			'text',
			{
				x: (nutX + saddleX) / 2,
				y: dimY + 26,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 14,
				'text-anchor': 'middle',
				'data-visual-scale': '',
			},
			`${scaleText} in`,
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
			`${tensionText} lbf`,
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
			'No max-safe tension',
		),
	)

	return svg
}

export function renderStringTensionVisual(form: HTMLFormElement, result: TensionSuccess | null): void {
	if (!result || !finite(result.tensionLbf) || !finite(result.scale_in) || result.scale_in <= 0) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, stringTensionSvg(result))
}
