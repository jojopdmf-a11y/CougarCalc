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

function crownPath(cx: number, boardY: number, halfW: number, height: number): string {
	const left = cx - halfW
	const right = cx + halfW
	const top = boardY - height
	return `M ${left} ${boardY} C ${left} ${top} ${right} ${top} ${right} ${boardY} Z`
}

export function nutHeightSvg(result: NutHeightSuccess): SVGSVGElement {
	const W = 640
	const H = 292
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
			'NUT TO FIRST FRET',
		),
	)

	const boardX = 56
	const boardY = 176
	const boardW = 528
	const boardH = 36
	const nutX = 88
	const nutW = 48
	const nutTop = 90
	const fretX = 292
	const fretHalf = 16
	const fretH = 36
	const crownTop = boardY - fretH
	const gap = clamp(result.firstFretIn * 1400, 28, 48)
	const stringY = crownTop - gap
	const slotX = nutX + nutW * 0.45
	const bracketX = fretX + fretHalf + 28

	svg.append(
		svgEl('rect', {
			x: boardX,
			y: boardY,
			width: boardW,
			height: boardH,
			fill: 'var(--bg)',
			'data-visual-board': '',
		}),
		svgEl('line', {
			x1: boardX,
			y1: boardY,
			x2: boardX + boardW,
			y2: boardY,
			stroke: 'var(--text-muted)',
			'stroke-width': 2,
			'data-visual-board-edge': '',
		}),
	)

	const nutPath = [
		`M ${nutX} ${boardY}`,
		`L ${nutX} ${nutTop}`,
		`L ${slotX - 8} ${nutTop}`,
		`L ${slotX - 4} ${stringY}`,
		`L ${slotX + 6} ${stringY}`,
		`L ${slotX + 10} ${nutTop}`,
		`L ${nutX + nutW} ${nutTop}`,
		`L ${nutX + nutW} ${boardY}`,
		'Z',
	].join(' ')

	svg.append(
		svgEl('path', {
			d: nutPath,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.7,
			'data-visual-nut': '',
			'data-nut-left': nutX,
			'data-nut-right': nutX + nutW,
			y: nutTop,
			height: boardY - nutTop,
		}),
		svgEl('path', {
			d: crownPath(fretX, boardY, fretHalf, fretH),
			fill: 'var(--on)',
			stroke: 'var(--on)',
			'stroke-width': 1.2,
			'data-visual-fret': '',
			'data-crown-base': boardY,
			'data-crown-top': crownTop,
			'data-fret-right': fretX + fretHalf,
			y: crownTop,
			height: fretH,
		}),
		svgEl('line', {
			x1: slotX,
			y1: stringY,
			x2: 572,
			y2: stringY,
			stroke: 'var(--accent)',
			'stroke-width': 3,
			'stroke-linecap': 'round',
			'data-visual-string': '',
		}),
	)

	const midY = (stringY + crownTop) / 2
	svg.append(
		svgEl('line', {
			x1: bracketX,
			y1: stringY,
			x2: bracketX,
			y2: crownTop,
			stroke: 'var(--on)',
			'stroke-width': 1.7,
			'data-visual-clearance-tick': '',
		}),
		svgEl('polygon', {
			points: `${bracketX},${stringY} ${bracketX - 5},${stringY + 8} ${bracketX + 5},${stringY + 8}`,
			fill: 'var(--on)',
		}),
		svgEl('polygon', {
			points: `${bracketX},${crownTop} ${bracketX - 5},${crownTop - 8} ${bracketX + 5},${crownTop - 8}`,
			fill: 'var(--on)',
		}),
		svgEl('line', {
			x1: bracketX - 8,
			y1: stringY,
			x2: bracketX + 8,
			y2: stringY,
			stroke: 'var(--on)',
			'stroke-width': 1.7,
		}),
		svgEl('line', {
			x1: bracketX - 8,
			y1: crownTop,
			x2: bracketX + 8,
			y2: crownTop,
			stroke: 'var(--on)',
			'stroke-width': 1.7,
		}),
		svgEl(
			'text',
			{
				x: bracketX + 24,
				y: midY + 5,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'font-weight': 500,
				'data-visual-clearance': '',
			},
			`${heightText} ${unit}`,
		),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: nutX - 18,
				y: nutTop + 28,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'end',
				'data-visual-nut-label': '',
			},
			'Nut',
		),
		svgEl(
			'text',
			{
				x: fretX,
				y: boardY + boardH + 26,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'middle',
				'data-visual-fret-label': '',
			},
			'1st fret',
		),
	)

	if (finite(result.nutSlotVsFret)) {
		svg.append(
			svgEl(
				'text',
				{
					x: W / 2,
					y: 260,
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
