import { formatDualLength, formatMs } from '../calcs/format.ts'
import type { CardioidSubSuccess } from '../calcs/cardioid-sub.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function subBox(x: number, y: number, name: string, accent: boolean): SVGGElement {
	const g = svgEl('g', {})
	g.append(
		svgEl('rect', {
			x: x - 22,
			y: y - 18,
			width: 44,
			height: 36,
			rx: 4,
			fill: 'var(--surface)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.7,
		}),
		svgEl('circle', {
			cx: x,
			cy: y,
			r: 8,
			fill: 'var(--surface-2)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.2,
		}),
		svgEl(
			'text',
			{
				x,
				y: y - 28,
				fill: accent ? 'var(--on)' : 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 13,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			name,
		),
	)
	return g
}

export function cardioidSubSvg(result: CardioidSubSuccess): SVGSVGElement {
	const W = 640
	const H = 280
	const delayText = formatMs(result.rearDelayMs)
	const spacingText = formatDualLength(result.spacing_m)
	const label = `Cardioid sub array, top view. λ/4 spacing ${spacingText}. Rear delay ${delayText} ms, polarity inverted. Forward output, rear cancellation.`

	const rear = { x: 168, y: 168 }
	const front = { x: 392, y: 168 }

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Cardioid sub array', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 212,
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
			},
			'TOP VIEW',
		),
		svgEl(
			'text',
			{
				x: 604,
				y: 74,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'end',
			},
			'AUDIENCE',
		),
	)

	for (const r of [46, 78, 110]) {
		svg.append(
			svgEl('path', {
				d: `M ${front.x + 28} ${front.y - r} A ${r} ${r * 0.72} 0 0 1 ${front.x + 28} ${front.y + r}`,
				fill: 'none',
				stroke: 'var(--on)',
				'stroke-width': r === 46 ? 2 : 1.2,
				'stroke-opacity': r === 46 ? 0.9 : 0.35,
			}),
		)
	}
	for (const r of [40, 68]) {
		svg.append(
			svgEl('path', {
				d: `M ${rear.x - 26} ${rear.y - r} A ${r} ${r * 0.7} 0 0 0 ${rear.x - 26} ${rear.y + r}`,
				fill: 'none',
				stroke: 'var(--text-muted)',
				'stroke-width': 1.2,
				'stroke-dasharray': '4 5',
				'stroke-opacity': 0.55,
			}),
		)
	}

	svg.append(
		svgEl('line', {
			x1: rear.x + 24,
			y1: rear.y,
			x2: front.x - 24,
			y2: front.y,
			stroke: 'var(--accent)',
			'stroke-width': 1.5,
		}),
		svgEl('line', {
			x1: rear.x + 24,
			y1: rear.y - 6,
			x2: rear.x + 24,
			y2: rear.y + 6,
			stroke: 'var(--accent)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: front.x - 24,
			y1: front.y - 6,
			x2: front.x - 24,
			y2: front.y + 6,
			stroke: 'var(--accent)',
			'stroke-width': 1.4,
		}),
		svgEl(
			'text',
			{
				x: (rear.x + front.x) / 2,
				y: rear.y - 14,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				'text-anchor': 'middle',
				'data-visual-spacing': '',
			},
			spacingText,
		),
		svgEl(
			'text',
			{
				x: (rear.x + front.x) / 2,
				y: rear.y + 22,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			'λ/4 spacing',
		),
	)

	svg.append(
		subBox(rear.x, rear.y, 'Rear', false),
		subBox(front.x, front.y, 'Front', true),
		svgEl(
			'text',
			{
				x: rear.x,
				y: rear.y + 34,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			'polarity inverted',
		),
	)

	svg.append(
		svgEl('polygon', {
			points: '508,168 476,154 476,182',
			fill: 'var(--on)',
			'fill-opacity': 0.95,
		}),
		svgEl(
			'text',
			{
				x: 548,
				y: 164,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			'Forward',
		),
		svgEl(
			'text',
			{
				x: 548,
				y: 180,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			'output',
		),
		svgEl('polygon', {
			points: '78,168 108,156 108,180',
			fill: 'var(--text-muted)',
			'fill-opacity': 0.35,
		}),
		svgEl(
			'text',
			{
				x: 78,
				y: 198,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			'Rear cancel',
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
			`${delayText} ms`,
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
			'Rear sub delay',
		),
	)

	return svg
}

export function renderCardioidSubVisual(form: HTMLFormElement, result: CardioidSubSuccess | null): void {
	if (!result || !Number.isFinite(result.rearDelayMs) || !Number.isFinite(result.spacing_m)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, cardioidSubSvg(result))
}
