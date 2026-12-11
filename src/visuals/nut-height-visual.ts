import { formatInches, formatMm } from '../calcs/format.ts'
import type { NutHeightSuccess, NutHeightUnit } from '../calcs/nut-height.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

function formatLen(value: number, unit: NutHeightUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

export function nutHeightSvg(result: NutHeightSuccess): SVGSVGElement {
	const W = 640
	const H = 268
	const unit = result.unit
	const heightText = formatLen(result.firstFretAction, unit)
	const slotBit =
		finite(result.nutSlotVsFret) ? ` Slot vs fret ${formatInches(result.nutSlotVsFret)} in (comparison only).` : ''
	const label = `Nut height, side view. ${result.methodLabel}. Clearance over the first fret ${heightText} ${unit}.${slotBit} Measurement aid only — not a filing procedure.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Nut height', label),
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
			'NUT TO FIRST FRET',
		),
	)

	const nutX = 96
	const nutW = 28
	const nutTop = 108
	const nutH = 72
	const boardY = 156
	const boardH = 28
	const fretX = 248
	const fretW = 8
	const fretCrown = 12
	const gap = clamp(result.firstFretIn * 900, fretCrown + 16, 40)
	const stringY = boardY - gap
	const fretTop = boardY - fretCrown

	svg.append(
		svgEl('rect', {
			x: nutX,
			y: boardY,
			width: 500,
			height: boardH,
			rx: 3,
			fill: 'var(--surface)',
			stroke: 'var(--border)',
			'stroke-width': 1.25,
			'data-visual-board': '',
		}),
		svgEl('rect', {
			x: nutX - 6,
			y: nutTop,
			width: nutW,
			height: nutH,
			rx: 2,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.6,
			'data-visual-nut': '',
		}),
		svgEl('rect', {
			x: fretX - fretW / 2,
			y: fretTop,
			width: fretW,
			height: 12,
			rx: 1,
			fill: 'var(--surface)',
			stroke: 'var(--on)',
			'stroke-width': 1.6,
			'data-visual-fret': '',
		}),
		svgEl('line', {
			x1: nutX + nutW - 8,
			y1: stringY,
			x2: 560,
			y2: stringY,
			stroke: 'var(--accent)',
			'stroke-width': 2.2,
			'stroke-linecap': 'round',
			'data-visual-string': '',
		}),
		svgEl('line', {
			x1: fretX + 18,
			y1: stringY,
			x2: fretX + 18,
			y2: fretTop,
			stroke: 'var(--on)',
			'stroke-width': 1.3,
			'data-visual-clearance-tick': '',
		}),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: nutX - 14,
				y: nutTop + 22,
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
				x: fretX + 20,
				y: 94,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
			},
			'1st fret',
		),
	)

	const clearanceY = boardY + boardH + 28
	svg.append(
		svgEl(
			'text',
			{
				x: fretX + 18,
				y: clearanceY,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 14,
				'text-anchor': 'middle',
				'data-visual-clearance': '',
			},
			`${heightText} ${unit}`,
		),
	)

	if (finite(result.nutSlotVsFret)) {
		svg.append(
			svgEl(
				'text',
				{
					x: W / 2,
					y: 236,
					fill: 'var(--text-muted)',
					'font-family': 'var(--mono)',
					'font-size': 12,
					'text-anchor': 'middle',
					'data-visual-slot': '',
				},
				`Measured height + crown = ${formatInches(result.nutSlotVsFret)} in`,
			),
		)
	}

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
			`${heightText} ${unit}`,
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
			`${result.methodLabel}. Not a filing procedure.`,
		),
	)

	return svg
}

export function renderNutHeightVisual(form: HTMLFormElement, result: NutHeightSuccess | null): void {
	if (!result || !finite(result.firstFretAction) || !finite(result.firstFretIn)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, nutHeightSvg(result))
}
