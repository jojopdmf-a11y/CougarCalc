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

function crownPath(cx: number, boardY: number, halfW: number, height: number): string {
	const left = cx - halfW
	const right = cx + halfW
	const top = boardY - height
	return `M ${left} ${boardY} C ${left} ${top} ${right} ${top} ${right} ${boardY} Z`
}

function dimArrow(x: number, yTop: number, yBot: number, stroke: string, attr: string): SVGGElement {
	const g = svgEl('g', { [attr]: '' })
	g.append(
		svgEl('line', {
			x1: x,
			y1: yTop,
			x2: x,
			y2: yBot,
			stroke,
			'stroke-width': 1.5,
		}),
		svgEl('polygon', {
			points: `${x},${yTop} ${x - 4},${yTop + 7} ${x + 4},${yTop + 7}`,
			fill: stroke,
		}),
		svgEl('polygon', {
			points: `${x},${yBot} ${x - 4},${yBot - 7} ${x + 4},${yBot - 7}`,
			fill: stroke,
		}),
		svgEl('line', {
			x1: x - 6,
			y1: yTop,
			x2: x + 6,
			y2: yTop,
			stroke,
			'stroke-width': 1.5,
		}),
		svgEl('line', {
			x1: x - 6,
			y1: yBot,
			x2: x + 6,
			y2: yBot,
			stroke,
			'stroke-width': 1.5,
		}),
	)
	return g
}

export function actionWorksheetSvg(result: ActionSuccess): SVGSVGElement {
	const W = 640
	const H = 292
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

	const boardX = 40
	const boardY = 168
	const boardW = 560
	const boardH = 36
	const fretCount = 8
	const namedIndex = 4
	const fretXs = Array.from({ length: fretCount }, (_, i) => boardX + 40 + (i * (boardW - 80)) / (fretCount - 1))
	const namedX = fretXs[namedIndex] ?? boardX + boardW / 2
	const namedHalf = 9
	const namedH = 22
	const otherHalf = 5.5
	const otherH = 14
	const namedTop = boardY - namedH

	const maxAction = Math.max(result.bass, result.treble, 1e-6)
	let bassGap = clamp((result.bass / maxAction) * 40, 18, 44)
	let trebleGap = clamp((result.treble / maxAction) * 40, 12, 40)
	if (Math.abs(bassGap - trebleGap) < 10) {
		if (result.bass >= result.treble) bassGap = trebleGap + 12
		else trebleGap = bassGap + 12
	}
	const bassY = namedTop - bassGap
	const trebleY = namedTop - trebleGap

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
			'stroke-linecap': 'butt',
			'data-visual-board-edge': '',
		}),
	)

	fretXs.forEach((x, i) => {
		const named = i === namedIndex
		const half = named ? namedHalf : otherHalf
		const height = named ? namedH : otherH
		svg.append(
			svgEl('path', {
				d: crownPath(x, boardY, half, height),
				fill: named ? 'var(--on)' : 'var(--accent)',
				stroke: named ? 'var(--on)' : 'var(--accent)',
				'stroke-width': named ? 1.2 : 1,
				'data-visual-fret-crown': '',
				'data-crown-base': boardY,
				'data-crown-top': boardY - height,
				y: boardY - height,
				height,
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
			'stroke-width': 2.4,
			'stroke-linecap': 'round',
			'data-visual-bass-string': '',
		}),
		svgEl('line', {
			x1: boardX + 8,
			y1: trebleY,
			x2: boardX + boardW - 8,
			y2: trebleY,
			stroke: 'var(--accent)',
			'stroke-width': 2,
			'stroke-linecap': 'round',
			'data-visual-treble-string': '',
		}),
		dimArrow(namedX - 16, bassY, namedTop, 'var(--on)', 'data-visual-bass-tick'),
		dimArrow(namedX + 16, trebleY, namedTop, 'var(--accent)', 'data-visual-treble-tick'),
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
