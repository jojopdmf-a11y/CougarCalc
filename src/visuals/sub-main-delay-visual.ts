import { formatDualLength, formatMs } from '../calcs/format.ts'
import type { SubMainSuccess } from '../calcs/sub-main-delay.ts'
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

function cabinet(x: number, y: number, label: string, accent: boolean, floor: boolean): SVGGElement {
	const g = svgEl('g', {})
	const bodyY = floor ? y - 28 : y - 36
	g.append(
		svgEl('rect', {
			x: x - 16,
			y: bodyY,
			width: 32,
			height: floor ? 28 : 36,
			rx: 3,
			fill: 'var(--surface)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.6,
		}),
		svgEl('circle', {
			cx: x,
			cy: bodyY + (floor ? 14 : 16),
			r: floor ? 7 : 8,
			fill: 'var(--surface-2)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.2,
			'stroke-opacity': 0.85,
		}),
		svgEl(
			'text',
			{
				x,
				y: bodyY - 8,
				fill: accent ? 'var(--on)' : 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 13,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			label,
		),
	)
	return g
}

function pathChip(x: number, y: number, text: string, attr: string): SVGGElement {
	const width = Math.min(Math.max(text.length * 7.1 + 16, 92), 200)
	const g = svgEl('g', {})
	g.append(
		svgEl('rect', {
			x: x - width / 2,
			y: y - 12,
			width,
			height: 18,
			rx: 3,
			fill: 'var(--surface)',
			'fill-opacity': 0.9,
		}),
		svgEl(
			'text',
			{
				x,
				y: y + 2,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'middle',
				[attr]: '',
			},
			text,
		),
	)
	return g
}

export function subMainDelaySvg(result: SubMainSuccess): SVGSVGElement {
	const W = 640
	const H = 292
	const delayText = formatMs(result.t_set)
	const subText = formatDualLength(result.pathSub_m)
	const mainText = formatDualLength(result.pathMain_m)
	const channel =
		result.delayChannel === 'none'
			? 'Paths equal — no geometric delay.'
			: `Delay the ${result.delayChannel} (earlier) path.`
	const label = `Sub and main side view. Sub path ${subText}. Main path ${mainText}. Alignment delay ${delayText} ms. ${channel}`

	const listener = { x: 548, y: 168 }
	const pair = visualPair(result.pathSub_m, result.pathMain_m)
	const maxPx = 340
	const subLen = pair.a * maxPx
	const mainLen = pair.b * maxPx
	const subPos = {
		x: Math.min(Math.max(listener.x - subLen, 72), 300),
		y: 232,
	}
	const mainPos = {
		x: Math.min(Math.max(listener.x - mainLen * 0.92, 100), 260),
		y: 128,
	}

	const delaySub = result.delayChannel === 'sub'
	const delayMain = result.delayChannel === 'main'

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Sub / main delay', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 224,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
		svgEl('line', {
			x1: 28,
			y1: 232,
			x2: 612,
			y2: 232,
			stroke: 'var(--border)',
			'stroke-width': 1.4,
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
			'SIDE VIEW',
		),
		svgEl(
			'text',
			{
				x: listener.x,
				y: 74,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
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

	svg.append(path(mainPos, delayMain), path(subPos, delaySub))

	const mainMid = {
		x: mainPos.x * 0.5 + listener.x * 0.5,
		y: mainPos.y * 0.5 + listener.y * 0.5 - 14,
	}
	const subMid = {
		x: subPos.x * 0.48 + listener.x * 0.52,
		y: subPos.y * 0.48 + listener.y * 0.52 + 16,
	}
	svg.append(pathChip(mainMid.x, mainMid.y, mainText, 'data-visual-path-main'), pathChip(subMid.x, subMid.y, subText, 'data-visual-path-sub'))

	svg.append(
		cabinet(mainPos.x, mainPos.y, 'Main', delayMain, false),
		cabinet(subPos.x, subPos.y, 'Sub', delaySub, true),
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
		svgEl('line', {
			x1: listener.x,
			y1: listener.y + 11,
			x2: listener.x,
			y2: 232,
			stroke: 'var(--text-muted)',
			'stroke-width': 1.2,
			'stroke-dasharray': '2 3',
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
			channel,
		),
	)

	return svg
}

export function renderSubMainDelayVisual(form: HTMLFormElement, result: SubMainSuccess | null): void {
	if (
		!result ||
		!Number.isFinite(result.t_set) ||
		!Number.isFinite(result.pathSub_m) ||
		!Number.isFinite(result.pathMain_m)
	) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, subMainDelaySvg(result))
}
