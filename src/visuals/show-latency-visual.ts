import { formatDualLength, formatMs } from '../calcs/format.ts'
import type { ShowLatencySuccess } from '../calcs/show-latency.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const MAX_STAGES = 6
const MIN_SEG = 52

export type LatencyVisualLayout = {
	labels: string[]
}

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

export function showLatencySvg(result: ShowLatencySuccess, layout: LatencyVisualLayout): SVGSVGElement {
	const W = 640
	const H = 268
	const totalText = formatMs(result.totalMs)
	const stages = result.stageMs.filter((ms) => finite(ms))
	const shown = stages.slice(0, MAX_STAGES)
	const extra = stages.length > MAX_STAGES ? stages.length - MAX_STAGES : 0
	const names = shown.map((_, i) => layout.labels[i]?.trim() || `Stage ${i + 1}`)
	const stageBits = shown.map((ms, i) => `${names[i]} ${formatMs(ms)} ms`)
	const air =
		finite(result.airPath_m) ? ` Air path ${formatDualLength(result.airPath_m)}.` : ''
	const label = `Show latency timeline. ${stageBits.join(', ') || 'no stages'}. Total ${totalText} ms.${air}`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Show latency', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 200,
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
			'SIGNAL CHAIN',
		),
	)

	const left = 36
	const right = 604
	const barY = 100
	const barH = 36
	const n = Math.max(shown.length, 1)
	const weights = shown.map((ms) => Math.max(ms, 0))
	const weightSum = weights.reduce((a, b) => a + b, 0)
	const gaps = Math.max(n - 1, 0) * 8
	const inner = right - left - gaps
	const minTotal = MIN_SEG * n
	const usable = Math.max(inner, minTotal)
	const widths =
		weightSum > 0
			? weights.map((w) => Math.max((w / weightSum) * usable, MIN_SEG))
			: Array.from({ length: n }, () => usable / n)
	const widthSum = widths.reduce((a, b) => a + b, 0)
	const scale = widthSum > 0 ? inner / widthSum : 1
	const drawW = widths.map((w) => clamp(w * scale, MIN_SEG * 0.7, inner))

	let x = left
	shown.forEach((ms, i) => {
		const w = drawW[i] ?? MIN_SEG
		const accent = i === 0
		svg.append(
			svgEl('rect', {
				x,
				y: barY,
				width: w,
				height: barH,
				rx: 4,
				fill: 'var(--surface)',
				stroke: accent ? 'var(--on)' : 'var(--accent)',
				'stroke-width': 1.6,
				'data-visual-stage-bar': '',
			}),
			svgEl(
				'text',
				{
					x: x + w / 2,
					y: barY + barH + 18,
					fill: accent ? 'var(--on)' : 'var(--accent)',
					'font-family': 'var(--sans)',
					'font-size': 11,
					'font-weight': 600,
					'text-anchor': 'middle',
				},
				names[i],
			),
			svgEl(
				'text',
				{
					x: x + w / 2,
					y: barY + barH + 36,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 13,
					'text-anchor': 'middle',
					'data-visual-stage': '',
				},
				`${formatMs(ms)} ms`,
			),
		)
		x += w + 8
	})

	if (extra > 0) {
		svg.append(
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
				`+${extra} stage(s)`,
			),
		)
	}

	if (finite(result.airPath_m)) {
		svg.append(
			svgEl(
				'text',
				{
					x: W / 2,
					y: 232,
					fill: 'var(--text-muted)',
					'font-family': 'var(--mono)',
					'font-size': 12,
					'text-anchor': 'middle',
					'data-visual-air': '',
				},
				`Air path ${formatDualLength(result.airPath_m)}`,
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
			`${totalText} ms`,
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
			'Series total',
		),
	)

	return svg
}

export function renderShowLatencyVisual(
	form: HTMLFormElement,
	result: ShowLatencySuccess | null,
	layout: LatencyVisualLayout = { labels: [] },
): void {
	if (!result || !finite(result.totalMs) || result.stageMs.length === 0) {
		showToolVisualEmpty(form)
		return
	}
	if (result.stageMs.some((ms) => !finite(ms))) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, showLatencySvg(result, layout))
}
