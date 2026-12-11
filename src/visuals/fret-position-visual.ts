import { formatScaleDisplay, type FretPositionSuccess } from '../calcs/fret-position.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const SINGLE_INLAYS = [3, 5, 7, 9, 15, 17, 19, 21]
const DOUBLE_INLAYS = [12, 24]

function xAt(distance: number, scale: number, boardX: number, boardW: number): number {
	if (!(scale > 0) || !Number.isFinite(distance) || !Number.isFinite(scale)) return boardX
	return boardX + (distance / scale) * boardW
}

function fretDistance(result: FretPositionSuccess, fret: number): number | null {
	if (fret === 0) return 0
	const row = result.rows.find((item) => item.fret === fret)
	if (row && Number.isFinite(row.distanceFromNut)) return row.distanceFromNut
	if (fret === 12 && Number.isFinite(result.twelfthFret)) return result.twelfthFret
	return null
}

export function fretPositionSvg(result: FretPositionSuccess): SVGSVGElement {
	const W = 720
	const H = 196
	const padL = 40
	const padR = 28
	const boardX = padL
	const boardW = W - padL - padR
	const boardY = 36
	const boardH = 78
	const unit = result.scaleUnit
	const d12 = formatScaleDisplay(result.twelfthFret, unit)
	const scaleLabel = formatScaleDisplay(result.scale, unit)
	const highlightFret = 12
	const highlightDist = Number.isFinite(result.twelfthFret) ? result.twelfthFret : null
	const highlightLabel = d12
	const label = `Fretboard, ${scaleLabel} ${unit} scale, ${result.fretCount} frets. 12th fret / octave ${highlightLabel} ${unit} from the nut.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Fretboard', label),
	)

	svg.append(
		svgEl('rect', {
			x: boardX,
			y: boardY,
			width: boardW,
			height: boardH,
			rx: 3,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1.25,
		}),
	)

	const stringInset = 10
	for (let i = 0; i < 6; i++) {
		const y = boardY + stringInset + ((boardH - stringInset * 2) * i) / 5
		svg.append(
			svgEl('line', {
				x1: boardX,
				y1: y,
				x2: boardX + boardW,
				y2: y,
				stroke: 'var(--text-muted)',
				'stroke-width': i === 0 || i === 5 ? 1.1 : 0.7,
				'stroke-opacity': 0.45,
			}),
		)
	}

	const highlightPrev = highlightFret <= 1 ? 0 : fretDistance(result, highlightFret - 1)
	if (highlightDist != null && highlightPrev != null) {
		const x1 = xAt(highlightPrev, result.scale, boardX, boardW)
		const x2 = xAt(highlightDist, result.scale, boardX, boardW)
		svg.append(
			svgEl('rect', {
				x: x1,
				y: boardY + 1,
				width: Math.max(x2 - x1, 1.5),
				height: boardH - 2,
				fill: 'var(--accent)',
				'fill-opacity': 0.14,
			}),
		)
	}

	const drawInlay = (fret: number, doubleDot: boolean) => {
		if (fret > result.fretCount) return
		const prev = fret === 1 ? 0 : fretDistance(result, fret - 1)
		const at = fretDistance(result, fret)
		if (prev == null || at == null) return
		const cx = (xAt(prev, result.scale, boardX, boardW) + xAt(at, result.scale, boardX, boardW)) / 2
		const fill = fret === 12 || fret === 24 ? 'var(--on)' : 'var(--text-muted)'
		if (doubleDot) {
			svg.append(
				svgEl('circle', { cx, cy: boardY + boardH * 0.32, r: 3.2, fill, 'fill-opacity': 0.9 }),
				svgEl('circle', { cx, cy: boardY + boardH * 0.68, r: 3.2, fill, 'fill-opacity': 0.9 }),
			)
			return
		}
		svg.append(svgEl('circle', { cx, cy: boardY + boardH / 2, r: 3.2, fill, 'fill-opacity': 0.85 }))
	}

	for (const fret of SINGLE_INLAYS) drawInlay(fret, false)
	for (const fret of DOUBLE_INLAYS) drawInlay(fret, true)

	svg.append(
		svgEl('line', {
			x1: boardX,
			y1: boardY - 1,
			x2: boardX,
			y2: boardY + boardH + 1,
			stroke: 'var(--text)',
			'stroke-width': 5,
			'stroke-linecap': 'square',
		}),
	)

	const drawn = new Set<number>()
	for (const row of result.rows) {
		if (!Number.isFinite(row.distanceFromNut)) continue
		drawn.add(row.fret)
		const x = xAt(row.distanceFromNut, result.scale, boardX, boardW)
		const isTwelfth = row.fret === 12
		svg.append(
			svgEl('line', {
				x1: x,
				y1: boardY,
				x2: x,
				y2: boardY + boardH,
				stroke: isTwelfth ? 'var(--accent)' : 'var(--text)',
				'stroke-width': isTwelfth ? 2.4 : 1,
				'stroke-opacity': isTwelfth ? 1 : 0.72,
			}),
		)
	}
	if (!drawn.has(12) && Number.isFinite(result.twelfthFret)) {
		const x = xAt(result.twelfthFret, result.scale, boardX, boardW)
		svg.append(
			svgEl('line', {
				x1: x,
				y1: boardY,
				x2: x,
				y2: boardY + boardH,
				stroke: 'var(--accent)',
				'stroke-width': 2.4,
				'stroke-dasharray': '3 3',
			}),
		)
	}

	svg.append(
		svgEl('line', {
			x1: boardX + boardW,
			y1: boardY,
			x2: boardX + boardW,
			y2: boardY + boardH,
			stroke: 'var(--text-muted)',
			'stroke-width': 3,
		}),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: boardX,
				y: 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'text-anchor': 'start',
			},
			'Nut',
		),
		svgEl(
			'text',
			{
				x: boardX + boardW,
				y: 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'text-anchor': 'end',
			},
			'Saddle',
		),
	)

	if (Number.isFinite(result.twelfthFret)) {
		const x12 = xAt(result.twelfthFret, result.scale, boardX, boardW)
		svg.append(
			svgEl(
				'text',
				{
					x: x12,
					y: 22,
					fill: 'var(--on)',
					'font-family': 'var(--sans)',
					'font-size': 12,
					'font-weight': 600,
					'text-anchor': 'middle',
				},
				'12 / octave',
			),
		)
	}

	if (highlightDist != null) {
		const xH = xAt(highlightDist, result.scale, boardX, boardW)
		const dimY = boardY + boardH + 28
		svg.append(
			svgEl('line', {
				x1: boardX,
				y1: dimY,
				x2: xH,
				y2: dimY,
				stroke: 'var(--accent)',
				'stroke-width': 1.25,
			}),
			svgEl('line', {
				x1: boardX,
				y1: dimY - 5,
				x2: boardX,
				y2: dimY + 5,
				stroke: 'var(--accent)',
				'stroke-width': 1.25,
			}),
			svgEl('line', {
				x1: xH,
				y1: dimY - 5,
				x2: xH,
				y2: dimY + 5,
				stroke: 'var(--accent)',
				'stroke-width': 1.25,
			}),
			svgEl(
				'text',
				{
					x: (boardX + xH) / 2,
					y: dimY + 16,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 14,
					'font-weight': 500,
					'text-anchor': 'middle',
					'data-visual-primary': '',
				},
				`${highlightLabel} ${unit}`,
			),
		)
	}

	svg.append(
		svgEl(
			'text',
			{
				x: boardX + boardW / 2,
				y: H - 10,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			`${scaleLabel} ${unit} · ${result.fretCount} frets · 12-TET from nut`,
		),
	)

	return svg
}

export function renderFretPositionVisual(form: HTMLFormElement, result: FretPositionSuccess | null): void {
	if (!result || !Number.isFinite(result.scale) || result.scale <= 0 || !Number.isFinite(result.twelfthFret)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, fretPositionSvg(result))
}
