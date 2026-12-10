import { equivalentDistanceIn, formatDelayMsDisplay, type SpeakerDelaySuccess } from '../calcs/speaker-delay.ts'
import { unitLabel } from '../calcs/format.ts'
import type { LengthUnit } from '../calcs/units.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

/** Keep extreme path ratios readable without changing the labeled distances. */
function visualPair(a: number, b: number): { a: number; b: number } {
	const max = Math.max(a, b)
	const min = Math.min(a, b)
	if (!(max > 0) || !Number.isFinite(max) || !Number.isFinite(min)) return { a: 1, b: 1 }
	const ratio = max / Math.max(min, max * 1e-6)
	const clamped = Math.min(Math.max(ratio, 1), 4)
	if (a >= b) return { a: 1, b: 1 / clamped }
	return { a: 1 / clamped, b: 1 }
}

function formatPath(meters: number, unit: LengthUnit): string {
	if (!Number.isFinite(meters)) return '—'
	return `${equivalentDistanceIn(meters, unit).toFixed(3)} ${unitLabel(unit)}`
}

function speakerMark(
	x: number,
	y: number,
	listenerX: number,
	listenerY: number,
	name: string,
	sub: string,
	accent: boolean,
): SVGGElement {
	const ang = (Math.atan2(listenerY - y, listenerX - x) * 180) / Math.PI
	const g = svgEl('g', {})
	const icon = svgEl('g', { transform: `translate(${x} ${y}) rotate(${ang})` })
	icon.append(
		svgEl('rect', {
			x: -12,
			y: -10,
			width: 20,
			height: 20,
			rx: 3,
			fill: 'var(--surface)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.6,
		}),
		svgEl('polygon', {
			points: '8,-7 20,0 8,7',
			fill: accent ? 'var(--on)' : 'var(--accent)',
			'fill-opacity': 0.9,
		}),
	)
	g.append(
		icon,
		svgEl(
			'text',
			{
				x,
				y: y - 20,
				fill: accent ? 'var(--on)' : 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 13,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			name,
		),
		svgEl(
			'text',
			{
				x,
				y: y + 30,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			sub,
		),
	)
	return g
}

export function speakerDelaySvg(result: SpeakerDelaySuccess, lengthUnit: LengthUnit): SVGSVGElement {
	const W = 640
	const H = 280
	const delayText = formatDelayMsDisplay(result.t_set)
	const pathAText = formatPath(result.pathA_m, lengthUnit)
	const pathBText = formatPath(result.pathB_m, lengthUnit)
	const label = `Speaker delay diagram. Path A ${pathAText}, path B ${pathBText}. ${result.delayChannelLabel} ${delayText} ms.`

	const listener = { x: 548, y: 168 }
	const pair = visualPair(result.pathA_m, result.pathB_m)
	const maxPx = 360
	const aLen = pair.a * maxPx
	const bLen = pair.b * maxPx
	const aPos = {
		x: Math.max(86, listener.x + aLen * Math.cos(Math.PI + 0.34)),
		y: Math.min(Math.max(78, listener.y + aLen * Math.sin(Math.PI + 0.34)), 210),
	}
	const bPos = {
		x: Math.max(86, listener.x + bLen * Math.cos(Math.PI - 0.34)),
		y: Math.min(Math.max(78, listener.y + bLen * Math.sin(Math.PI - 0.34)), 232),
	}

	const delayA = result.delayChannel === 'A'
	const delayB = result.delayChannel === 'B'
	const aSub = result.fartherPath === 'A' ? 'farther' : result.fartherPath === 'B' ? 'closer' : 'same length'
	const bSub = result.fartherPath === 'B' ? 'farther' : result.fartherPath === 'A' ? 'closer' : 'same length'

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Speaker delay', label),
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
				'letter-spacing': '0.08em',
			},
			'STAGE',
		),
		svgEl(
			'text',
			{
				x: listener.x,
				y: 74,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'letter-spacing': '0.08em',
				'text-anchor': 'middle',
			},
			'SEAT',
		),
	)

	const path = (from: { x: number; y: number }, accent: boolean) =>
		svgEl('line', {
			x1: from.x,
			y1: from.y,
			x2: listener.x,
			y2: listener.y,
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': accent ? 2.2 : 1.6,
			'stroke-dasharray': accent ? undefined : '5 4',
			'stroke-linecap': 'round',
		})

	svg.append(path(aPos, delayA), path(bPos, delayB))

	const midLabel = (
		from: { x: number; y: number },
		text: string,
		attr: string,
		nudgeY: number,
	) => {
		const mx = from.x * 0.55 + listener.x * 0.45
		const my = from.y * 0.55 + listener.y * 0.45 + nudgeY
		const g = svgEl('g', {})
		g.append(
			svgEl('rect', {
				x: mx - 46,
				y: my - 12,
				width: 92,
				height: 18,
				rx: 3,
				fill: 'var(--surface)',
				'fill-opacity': 0.88,
			}),
			svgEl(
				'text',
				{
					x: mx,
					y: my + 2,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 13,
					'text-anchor': 'middle',
					[attr]: '',
				},
				text,
			),
		)
		return g
	}

	svg.append(
		midLabel(aPos, pathAText, 'data-visual-path-a', -10),
		midLabel(bPos, pathBText, 'data-visual-path-b', 18),
	)

	svg.append(
		speakerMark(aPos.x, aPos.y, listener.x, listener.y, 'A', aSub, delayA),
		speakerMark(bPos.x, bPos.y, listener.x, listener.y, 'B', bSub, delayB),
	)

	svg.append(
		svgEl('circle', {
			cx: listener.x,
			cy: listener.y,
			r: 11,
			fill: 'var(--surface)',
			stroke: 'var(--text)',
			'stroke-width': 1.8,
		}),
		svgEl('circle', {
			cx: listener.x,
			cy: listener.y,
			r: 4,
			fill: 'var(--text)',
		}),
		svgEl(
			'text',
			{
				x: listener.x,
				y: listener.y + 28,
				fill: 'var(--text)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			'Listener',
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
			result.delayChannelLabel,
		),
	)

	return svg
}

export function renderSpeakerDelayVisual(
	form: HTMLFormElement,
	result: SpeakerDelaySuccess | null,
	lengthUnit: LengthUnit,
): void {
	if (
		!result ||
		!Number.isFinite(result.t_set) ||
		!Number.isFinite(result.pathA_m) ||
		!Number.isFinite(result.pathB_m)
	) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, speakerDelaySvg(result, lengthUnit))
}
