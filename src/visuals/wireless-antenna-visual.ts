import { formatDualLength, formatMeters } from '../calcs/format.ts'
import type { WirelessSuccess } from '../calcs/wireless-antenna.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function whip(x: number, baseY: number, tipY: number, name: string): SVGGElement {
	const g = svgEl('g', {})
	g.append(
		svgEl('line', {
			x1: x,
			y1: baseY,
			x2: x,
			y2: tipY,
			stroke: 'var(--accent)',
			'stroke-width': 2.4,
			'stroke-linecap': 'round',
		}),
		svgEl('circle', {
			cx: x,
			cy: tipY,
			r: 5,
			fill: 'var(--surface)',
			stroke: 'var(--on)',
			'stroke-width': 1.6,
		}),
		svgEl('rect', {
			x: x - 10,
			y: baseY - 6,
			width: 20,
			height: 12,
			rx: 2,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.3,
		}),
		svgEl(
			'text',
			{
				x: x + (name === 'A' ? -18 : 18),
				y: (baseY + tipY) / 2,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 13,
				'font-weight': 600,
				'text-anchor': name === 'A' ? 'end' : 'start',
			},
			name,
		),
	)
	return g
}

export function wirelessAntennaSvg(result: WirelessSuccess): SVGSVGElement {
	const W = 640
	const H = 280
	const spacingText = formatMeters(result.quarterWave_m)
	const lambdaText = formatMeters(result.lambda_m)
	const approxText = formatMeters(result.lambdaApprox_m)
	const label = `Wireless diversity antennas. Spacing ¼λ ${spacingText} m. Wavelength ${lambdaText} m (c/f), ≈ ${approxText} m from 300/f_MHz.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Wireless antenna spacing', label),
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
			'DIVERSITY PAIR',
		),
	)

	const left = 168
	const right = 472
	const baseY = 196
	const tipY = 88
	svg.append(
		svgEl('line', {
			x1: 48,
			y1: baseY,
			x2: 592,
			y2: baseY,
			stroke: 'var(--border)',
			'stroke-width': 2,
		}),
	)

	svg.append(whip(left, baseY, tipY, 'A'), whip(right, baseY, tipY, 'B'))

	const dimY = 128
	svg.append(
		svgEl('line', {
			x1: left,
			y1: dimY,
			x2: right,
			y2: dimY,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: left,
			y1: dimY - 7,
			x2: left,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: right,
			y1: dimY - 7,
			x2: right,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl(
			'text',
			{
				x: (left + right) / 2,
				y: dimY - 10,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-spacing': '',
			},
			`${spacingText} m`,
		),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: 238,
				fill: 'var(--text-muted)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'middle',
				'data-visual-lambda': '',
			},
			`λ ${lambdaText} m  ·  ¼λ ${formatDualLength(result.quarterWave_m)}`,
		),
		svgEl(
			'text',
			{
				x: W / 2,
				y: 256,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			`300/f_MHz ≈ ${approxText} m`,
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
			`${spacingText} m`,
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
			'Diversity minimum ¼λ',
		),
	)

	return svg
}

export function renderWirelessAntennaVisual(form: HTMLFormElement, result: WirelessSuccess | null): void {
	if (
		!result ||
		!Number.isFinite(result.quarterWave_m) ||
		result.quarterWave_m <= 0 ||
		!Number.isFinite(result.lambda_m)
	) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, wirelessAntennaSvg(result))
}
