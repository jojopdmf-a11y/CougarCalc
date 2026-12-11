import { formatInches, formatMm } from '../calcs/format.ts'
import type { ActionSuccess, ActionUnit } from '../calcs/action-worksheet.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

function formatLen(value: number, unit: ActionUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

export function actionWorksheetSvg(result: ActionSuccess): SVGSVGElement {
	const W = 640
	const H = 280
	const unit = result.unit
	const bassText = formatLen(result.bass, unit)
	const trebleText = formatLen(result.treble, unit)
	const primary = `${bassText} / ${trebleText} ${unit}`
	const label = `Action worksheet, side view. ${primary} at fret ${result.fretNumber}. Bass ${bassText} ${unit}, treble ${trebleText} ${unit}. Guide, not hard rules. No saddle-height formula.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Action worksheet', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 214,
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
			'SIDE VIEW',
		),
		svgEl(
			'text',
			{
				x: 604,
				y: 74,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'end',
				'data-visual-fret': '',
			},
			`Fret ${result.fretNumber}`,
		),
	)

	const boardX = 48
	const boardY = 148
	const boardW = 544
	const boardH = 28
	const fretCount = 8
	const namedIndex = 4
	const fretXs = Array.from({ length: fretCount }, (_, i) => boardX + 36 + (i * (boardW - 72)) / (fretCount - 1))
	const namedX = fretXs[namedIndex] ?? boardX + boardW / 2

	const maxAction = Math.max(result.bass, result.treble, 1e-6)
	const namedCrown = 14
	let bassH = clamp((result.bass / maxAction) * 40, namedCrown + 16, 48)
	let trebleH = clamp((result.treble / maxAction) * 40, namedCrown + 8, 44)
	if (Math.abs(bassH - trebleH) < 10) {
		if (result.bass >= result.treble) bassH = trebleH + 10
		else trebleH = bassH + 10
	}
	const bassY = boardY - bassH
	const trebleY = boardY - trebleH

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
			'data-visual-board': '',
		}),
	)

	fretXs.forEach((x, i) => {
		const named = i === namedIndex
		svg.append(
			svgEl('rect', {
				x: x - (named ? 4 : 2.5),
				y: boardY - (named ? 14 : 8),
				width: named ? 8 : 5,
				height: named ? 14 : 8,
				rx: 1,
				fill: 'var(--surface)',
				stroke: named ? 'var(--on)' : 'var(--accent)',
				'stroke-width': named ? 1.6 : 1.2,
				...(named ? { 'data-visual-named-fret': '' } : {}),
			}),
		)
	})

	svg.append(
		svgEl('line', {
			x1: boardX + 8,
			y1: bassY,
			x2: boardX + boardW - 8,
			y2: bassY,
			stroke: 'var(--on)',
			'stroke-width': 2.2,
			'stroke-linecap': 'round',
			'data-visual-bass-string': '',
		}),
		svgEl('line', {
			x1: boardX + 8,
			y1: trebleY,
			x2: boardX + boardW - 8,
			y2: trebleY,
			stroke: 'var(--accent)',
			'stroke-width': 1.8,
			'stroke-linecap': 'round',
			'data-visual-treble-string': '',
		}),
		svgEl('line', {
			x1: namedX,
			y1: bassY,
			x2: namedX,
			y2: boardY,
			stroke: 'var(--on)',
			'stroke-width': 1.2,
			'stroke-dasharray': '3 3',
			'data-visual-bass-tick': '',
		}),
		svgEl('line', {
			x1: namedX + 10,
			y1: trebleY,
			x2: namedX + 10,
			y2: boardY,
			stroke: 'var(--accent)',
			'stroke-width': 1.2,
			'stroke-dasharray': '3 3',
			'data-visual-treble-tick': '',
		}),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: boardY + boardH + 26,
				fill: 'var(--on)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				'text-anchor': 'middle',
				'data-visual-bass': '',
			},
			`Bass ${bassText} ${unit}`,
		),
		svgEl(
			'text',
			{
				x: W / 2,
				y: boardY + boardH + 48,
				fill: 'var(--accent)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				'text-anchor': 'middle',
				'data-visual-treble': '',
			},
			`Treble ${trebleText} ${unit}`,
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
			primary,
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
			`Action at fret ${result.fretNumber} (bass / treble). Not a spec.`,
		),
	)

	return svg
}

export function renderActionWorksheetVisual(form: HTMLFormElement, result: ActionSuccess | null): void {
	if (!result || !finite(result.bass) || !finite(result.treble) || !finite(result.fretNumber)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, actionWorksheetSvg(result))
}
