import { formatLbf } from '../calcs/format.ts'
import type { StringSetSuccess } from '../calcs/string-set.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const MAX_STRINGS = 8
const BAR_W = 36
const BAR_MAX_H = 96

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

export function stringSetSvg(result: StringSetSuccess): SVGSVGElement {
	const W = 640
	const H = 280
	const totalText = formatLbf(result.totalLbf)
	const rows = result.strings.filter((s) => finite(s.tensionLbf)).slice(0, MAX_STRINGS)
	const extra = result.strings.length > MAX_STRINGS ? result.strings.length - MAX_STRINGS : 0
	const bits = rows.map((s) => `${s.name}: ${formatLbf(s.tensionLbf)} lbf`)
	const label = `String-set tension. ${bits.join(', ') || 'no strings'}. Total ${totalText} lbf.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('String-set tension', label),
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
			'PER STRING',
		),
	)

	const n = Math.max(rows.length, 1)
	const left = 56
	const right = 584
	const span = right - left
	const xs =
		n <= 1
			? [(left + right) / 2]
			: Array.from({ length: n }, (_, i) => left + (span * i) / (n - 1))
	const maxT = rows.reduce((m, s) => Math.max(m, s.tensionLbf), 0) || 1
	const baseY = 188

	rows.forEach((s, i) => {
		const cx = xs[i]
		const h = clamp((s.tensionLbf / maxT) * BAR_MAX_H, 10, BAR_MAX_H)
		const accent = i === 0
		svg.append(
			svgEl('rect', {
				x: cx - BAR_W / 2,
				y: baseY - h,
				width: BAR_W,
				height: h,
				rx: 3,
				fill: 'var(--surface)',
				stroke: accent ? 'var(--on)' : 'var(--accent)',
				'stroke-width': 1.6,
				'data-visual-bar': '',
			}),
			svgEl(
				'text',
				{
					x: cx,
					y: baseY + 20,
					fill: accent ? 'var(--on)' : 'var(--accent)',
					'font-family': 'var(--sans)',
					'font-size': 12,
					'font-weight': 600,
					'text-anchor': 'middle',
				},
				s.name,
			),
			svgEl(
				'text',
				{
					x: cx,
					y: baseY + 38,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 13,
					'text-anchor': 'middle',
					'data-visual-string': '',
				},
				`${formatLbf(s.tensionLbf)} lbf`,
			),
		)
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
				`+${extra} string(s)`,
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
			`${totalText} lbf`,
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
			'Total = Σ Ti. Not a neck-safe rating.',
		),
	)

	return svg
}

export function renderStringSetVisual(form: HTMLFormElement, result: StringSetSuccess | null): void {
	if (!result || !finite(result.totalLbf) || result.strings.length === 0) {
		showToolVisualEmpty(form)
		return
	}
	if (result.strings.some((s) => !finite(s.tensionLbf))) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, stringSetSvg(result))
}
