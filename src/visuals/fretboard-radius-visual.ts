import { formatInches, formatMm } from '../calcs/format.ts'
import type { RadiusSuccess, RadiusUnit } from '../calcs/fretboard-radius.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function formatLen(value: number, unit: RadiusUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

export type RadiusVisualLayout = {
	width: number | null
}

function primaryLabel(result: RadiusSuccess): string {
	if (result.mode === 'conical') return `${formatLen(result.rx ?? 0, result.unit)} ${result.unit}`
	if (result.mode === 'radius-from-sagitta') return `${formatLen(result.radius ?? 0, result.unit)} ${result.unit}`
	return `${formatLen(result.sagitta ?? 0, result.unit)} ${result.unit}`
}

export function fretboardRadiusSvg(result: RadiusSuccess, layout: RadiusVisualLayout): SVGSVGElement {
	const W = 640
	const H = 236
	const primary = primaryLabel(result)
	const width = layout.width
	const sagitta = result.sagitta
	const radius = result.radius
	const hasArc =
		width != null &&
		Number.isFinite(width) &&
		width > 0 &&
		sagitta != null &&
		Number.isFinite(sagitta) &&
		sagitta > 0
	const widthText = width != null && Number.isFinite(width) ? `${formatLen(width, result.unit)} ${result.unit}` : ''
	const sagText = sagitta != null && Number.isFinite(sagitta) ? `${formatLen(sagitta, result.unit)} ${result.unit}` : primary
	const rText = radius != null && Number.isFinite(radius) ? `${formatLen(radius, result.unit)} ${result.unit}` : ''
	const label = hasArc
		? `Fretboard radius cross-section. Width ${widthText}, sagitta ${sagText}. Vertical scale exaggerated.`
		: `Fretboard radius. ${primary}.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Fretboard radius', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 16,
			width: 608,
			height: 204,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
	)

	if (hasArc && width != null && sagitta != null) {
		const chordX1 = 90
		const chordX2 = 550
		const chordW = chordX2 - chordX1
		const chordY = 168
		const truePx = (sagitta / width) * chordW
		const exaggerated = truePx * 6
		const sagPx = Math.min(Math.max(Number.isFinite(exaggerated) ? exaggerated : 36, 22), 88)
		const midX = (chordX1 + chordX2) / 2
		const apexY = chordY - sagPx
		const controlY = chordY - 2 * sagPx

		svg.append(
			svgEl('path', {
				d: `M ${chordX1} ${chordY} Q ${midX} ${controlY} ${chordX2} ${chordY} L ${chordX2} ${chordY + 10} L ${chordX1} ${chordY + 10} Z`,
				fill: 'var(--surface)',
				stroke: 'var(--accent)',
				'stroke-width': 2.2,
			}),
			svgEl('line', {
				x1: chordX1,
				y1: chordY,
				x2: chordX2,
				y2: chordY,
				stroke: 'var(--text-muted)',
				'stroke-width': 1.4,
			}),
			svgEl('line', {
				x1: chordX1,
				y1: chordY,
				x2: chordX1,
				y2: chordY + 8,
				stroke: 'var(--text-muted)',
				'stroke-width': 1.2,
			}),
			svgEl('line', {
				x1: chordX2,
				y1: chordY,
				x2: chordX2,
				y2: chordY + 8,
				stroke: 'var(--text-muted)',
				'stroke-width': 1.2,
			}),
			svgEl('line', {
				x1: midX,
				y1: apexY + 4,
				x2: midX,
				y2: chordY,
				stroke: 'var(--on)',
				'stroke-width': 1.4,
				'stroke-dasharray': '3 3',
			}),
			svgEl('line', {
				x1: midX - 6,
				y1: apexY + 4,
				x2: midX + 6,
				y2: apexY + 4,
				stroke: 'var(--on)',
				'stroke-width': 1.3,
			}),
		)

		svg.append(
			svgEl(
				'text',
				{
					x: midX,
					y: chordY + 22,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 13,
					'text-anchor': 'middle',
					'data-visual-width': '',
				},
				widthText,
			),
			svgEl(
				'text',
				{
					x: midX + 18,
					y: (apexY + chordY) / 2,
					fill: 'var(--on)',
					'font-family': 'var(--mono)',
					'font-size': 14,
					'font-weight': 500,
					'data-visual-sagitta': '',
				},
				sagText,
			),
			svgEl(
				'text',
				{
					x: 36,
					y: 40,
					fill: 'var(--text-muted)',
					'font-family': 'var(--sans)',
					'font-size': 11,
				},
				'CROSS-SECTION',
			),
			svgEl(
				'text',
				{
					x: W / 2,
					y: 44,
					fill: 'var(--text-muted)',
					'font-family': 'var(--sans)',
					'font-size': 11,
					'text-anchor': 'middle',
				},
				'Vertical scale exaggerated',
			),
		)

		if (rText) {
			svg.append(
				svgEl(
					'text',
					{
						x: 604,
						y: 40,
						fill: 'var(--text-muted)',
						'font-family': 'var(--sans)',
						'font-size': 12,
						'text-anchor': 'end',
					},
					`r ${rText}`,
				),
			)
		}
	} else {
		svg.append(
			svgEl(
				'text',
				{
					x: W / 2,
					y: 120,
					fill: 'var(--text-muted)',
					'font-family': 'var(--sans)',
					'font-size': 13,
					'text-anchor': 'middle',
				},
				result.mode === 'conical' ? 'Hartstein / Mottola cone Rx' : 'Enter radius and width for the arc',
			),
		)
	}

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: hasArc ? 214 : 168,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 20,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-primary': '',
			},
			primary,
		),
	)

	return svg
}

export function renderFretboardRadiusVisual(
	form: HTMLFormElement,
	result: RadiusSuccess | null,
	layout: RadiusVisualLayout = { width: null },
): void {
	if (!result) {
		showToolVisualEmpty(form)
		return
	}
	const primary = result.mode === 'conical' ? result.rx : result.mode === 'radius-from-sagitta' ? result.radius : result.sagitta
	if (primary == null || !Number.isFinite(primary)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, fretboardRadiusSvg(result, layout))
}
