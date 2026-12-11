import { formatInches, formatMm } from '../calcs/format.ts'
import type { NutSpacingSuccess, NutUnit } from '../calcs/nut-spacing.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function formatLen(value: number, unit: NutUnit): string {
	return unit === 'in' ? formatInches(value) : formatMm(value)
}

export function nutSpacingSvg(result: NutSpacingSuccess): SVGSVGElement {
	const W = 640
	const H = 256
	const unit = result.unit
	const gapText = formatLen(result.gap, unit)
	const eText = formatLen(result.eToE, unit)
	const n = result.centers.length
	const label = `Nut face, ${n} string slots. Equal edge gap ${gapText} ${unit}. E-to-E ${eText} ${unit}.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Nut spacing', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 16,
			width: 608,
			height: 224,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
		svgEl(
			'text',
			{
				x: 36,
				y: 40,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'letter-spacing': '0.08em',
			},
			'NUT FACE',
		),
	)

	const nutY = 64
	const nutH = 88
	const padL = 72
	const padR = 72
	const usable = W - padL - padR
	const span = Number.isFinite(result.eToE) && result.eToE > 0 ? result.eToE : 1
	const xAt = (center: number) => padL + (center / span) * usable

	svg.append(
		svgEl('rect', {
			x: padL - 18,
			y: nutY,
			width: usable + 36,
			height: nutH,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.7,
		}),
	)

	const gauges = result.gaugesInUnit
	const maxG = gauges.reduce((m, g) => (Number.isFinite(g) && g > m ? g : m), 0) || 1
	result.centers.forEach((center, i) => {
		if (!Number.isFinite(center)) return
		const x = xAt(center)
		const g = Number.isFinite(gauges[i]) && gauges[i] > 0 ? gauges[i] : maxG
		const slotW = Math.min(Math.max((g / maxG) * 10, 3.2), 14)
		svg.append(
			svgEl('rect', {
				x: x - slotW / 2,
				y: nutY - 2,
				width: slotW,
				height: nutH + 4,
				rx: 1.2,
				fill: 'var(--bg)',
				stroke: i === 0 || i === n - 1 ? 'var(--on)' : 'var(--text-muted)',
				'stroke-width': 1,
			}),
			svgEl('line', {
				x1: x,
				y1: nutY + nutH + 8,
				x2: x,
				y2: nutY + nutH + 28,
				stroke: 'var(--text-muted)',
				'stroke-width': 0.9,
				'stroke-opacity': 0.7,
			}),
		)
	})

	if (n >= 2 && Number.isFinite(result.centers[0]) && Number.isFinite(result.centers[n - 1])) {
		const x0 = xAt(result.centers[0])
		const x1 = xAt(result.centers[n - 1])
		const dimY = nutY + nutH + 40
		svg.append(
			svgEl('line', {
				x1: x0,
				y1: dimY,
				x2: x1,
				y2: dimY,
				stroke: 'var(--accent)',
				'stroke-width': 1.25,
			}),
			svgEl('line', {
				x1: x0,
				y1: dimY - 5,
				x2: x0,
				y2: dimY + 5,
				stroke: 'var(--accent)',
				'stroke-width': 1.25,
			}),
			svgEl('line', {
				x1: x1,
				y1: dimY - 5,
				x2: x1,
				y2: dimY + 5,
				stroke: 'var(--accent)',
				'stroke-width': 1.25,
			}),
			svgEl(
				'text',
				{
					x: (x0 + x1) / 2,
					y: dimY + 16,
					fill: 'var(--text-muted)',
					'font-family': 'var(--mono)',
					'font-size': 12,
					'text-anchor': 'middle',
				},
				`E-to-E ${eText} ${unit}`,
			),
		)
	}

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: H - 16,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 18,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-primary': '',
			},
			`${gapText} ${unit}`,
		),
	)

	return svg
}

export function renderNutSpacingVisual(form: HTMLFormElement, result: NutSpacingSuccess | null): void {
	if (
		!result ||
		!Number.isFinite(result.gap) ||
		!Number.isFinite(result.eToE) ||
		result.eToE <= 0 ||
		result.centers.length < 2 ||
		!result.centers.every((c) => Number.isFinite(c))
	) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, nutSpacingSvg(result))
}
