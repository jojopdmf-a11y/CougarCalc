import { formatInches, formatMm } from '../calcs/format.ts'
import type { BridgeSuccess, BridgeUnit } from '../calcs/bridge-placement.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function formatLen(value: number, unit: BridgeUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

export function bridgePlacementSvg(result: BridgeSuccess): SVGSVGElement {
	const W = 720
	const H = 220
	const unit = result.unit
	const speaking = formatLen(result.speakingLength, unit)
	const breakLen = formatLen(result.breakLength, unit)
	const comp = formatLen(result.compensation, unit)
	const label = `Bridge placement. Nut, 12th fret, scale ${breakLen} ${unit}. Speaking length ${speaking} ${unit} with compensation ${comp} ${unit}.`

	const padL = 44
	const padR = 96
	const nutX = padL
	const usable = W - padL - padR
	const hasComp = Number.isFinite(result.compensation) && result.compensation !== 0 && Number.isFinite(result.breakLength) && result.breakLength > 0
	const speakRatio = hasComp ? result.speakingLength / result.breakLength : 1
	const extraPx = hasComp ? Math.min(Math.max((speakRatio - 1) * usable, 16), 44) : 0
	const breakX = nutX + usable - extraPx
	const saddleX = nutX + usable
	const twelfthX = nutX + (breakX - nutX) * 0.5
	const neckY = 58
	const neckH = 56

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Bridge placement', label),
	)

	svg.append(
		svgEl('path', {
			d: `M ${breakX - 4} ${neckY - 6} L ${saddleX + 8} ${neckY - 14} Q ${W - 18} ${neckY + neckH / 2} ${saddleX + 8} ${neckY + neckH + 14} L ${breakX - 4} ${neckY + neckH + 6} Z`,
			fill: 'var(--surface)',
			stroke: 'var(--border)',
			'stroke-width': 1.3,
		}),
		svgEl('rect', {
			x: nutX,
			y: neckY,
			width: Math.max(breakX - nutX, 8),
			height: neckH,
			rx: 3,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1.25,
		}),
	)

	const stringInset = 10
	for (let i = 0; i < 6; i++) {
		const y = neckY + stringInset + ((neckH - stringInset * 2) * i) / 5
		svg.append(
			svgEl('line', {
				x1: nutX,
				y1: y,
				x2: saddleX,
				y2: y,
				stroke: 'var(--text-muted)',
				'stroke-width': i === 0 || i === 5 ? 1.1 : 0.7,
				'stroke-opacity': 0.45,
			}),
		)
	}

	svg.append(
		svgEl('line', {
			x1: nutX,
			y1: neckY - 1,
			x2: nutX,
			y2: neckY + neckH + 1,
			stroke: 'var(--text)',
			'stroke-width': 5,
			'stroke-linecap': 'square',
		}),
		svgEl('line', {
			x1: twelfthX,
			y1: neckY,
			x2: twelfthX,
			y2: neckY + neckH,
			stroke: 'var(--accent)',
			'stroke-width': 2.2,
		}),
		svgEl('line', {
			x1: breakX,
			y1: neckY,
			x2: breakX,
			y2: neckY + neckH,
			stroke: 'var(--text-muted)',
			'stroke-width': 2.4,
		}),
		svgEl('line', {
			x1: saddleX,
			y1: neckY - 4,
			x2: saddleX,
			y2: neckY + neckH + 4,
			stroke: 'var(--on)',
			'stroke-width': 3,
			'stroke-linecap': 'square',
		}),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: nutX,
				y: 42,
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
				x: twelfthX,
				y: 42,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			'12th fret',
		),
		svgEl(
			'text',
			{
				x: Math.min(saddleX + 8, W - 20),
				y: 42,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'end',
			},
			'Bridge / saddle',
		),
	)

	const dimY = neckY + neckH + 28
	svg.append(
		svgEl('line', {
			x1: nutX,
			y1: dimY,
			x2: breakX,
			y2: dimY,
			stroke: 'var(--accent)',
			'stroke-width': 1.25,
		}),
		svgEl('line', {
			x1: nutX,
			y1: dimY - 5,
			x2: nutX,
			y2: dimY + 5,
			stroke: 'var(--accent)',
			'stroke-width': 1.25,
		}),
		svgEl('line', {
			x1: breakX,
			y1: dimY - 5,
			x2: breakX,
			y2: dimY + 5,
			stroke: 'var(--accent)',
			'stroke-width': 1.25,
		}),
		svgEl(
			'text',
			{
				x: (nutX + breakX) / 2,
				y: dimY + 16,
				fill: 'var(--text-muted)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'middle',
			},
			`${breakLen} ${unit} break`,
		),
	)

	if (hasComp) {
		svg.append(
			svgEl('line', {
				x1: breakX,
				y1: dimY + 6,
				x2: saddleX,
				y2: dimY + 6,
				stroke: 'var(--on)',
				'stroke-width': 1.25,
			}),
			svgEl('line', {
				x1: saddleX,
				y1: dimY + 1,
				x2: saddleX,
				y2: dimY + 11,
				stroke: 'var(--on)',
				'stroke-width': 1.25,
			}),
			svgEl(
				'text',
				{
					x: (breakX + saddleX) / 2,
					y: dimY + 22,
					fill: 'var(--on)',
					'font-family': 'var(--mono)',
					'font-size': 11,
					'text-anchor': 'middle',
				},
				`+${comp}`,
			),
		)
	}

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: H - 12,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-primary': '',
			},
			`${speaking} ${unit}`,
		),
	)

	return svg
}

export function renderBridgePlacementVisual(form: HTMLFormElement, result: BridgeSuccess | null): void {
	if (!result || !Number.isFinite(result.speakingLength) || !Number.isFinite(result.breakLength) || result.breakLength <= 0) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, bridgePlacementSvg(result))
}
