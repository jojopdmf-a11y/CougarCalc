import { formatDb, formatDualLength, formatFixed } from '../calcs/format.ts'
import type { MaxSplSuccess } from '../calcs/max-spl.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

function maxSplPrimary(result: MaxSplSuccess): { formatted: string; unit: string } | null {
	if (
		finite(result.wattsForTarget) &&
		finite(result.wattsPerBox) &&
		finite(result.dBW) &&
		finite(result.headroomDb)
	) {
		return { formatted: formatFixed(result.wattsForTarget, 1), unit: 'W' }
	}
	if (finite(result.listenerSpl)) {
		return { formatted: formatDb(result.listenerSpl), unit: 'dB' }
	}
	return null
}

function speakerIcon(x: number, y: number): SVGGElement {
	const g = svgEl('g', {})
	g.append(
		svgEl('rect', {
			x: x - 18,
			y: y - 22,
			width: 32,
			height: 44,
			rx: 3,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.6,
			'data-visual-speaker': '',
		}),
		svgEl('circle', {
			cx: x - 2,
			cy: y,
			r: 9,
			fill: 'var(--surface-2)',
			stroke: 'var(--accent)',
			'stroke-width': 1.2,
		}),
		svgEl('polygon', {
			points: `${x + 14},${y - 8} ${x + 26},${y} ${x + 14},${y + 8}`,
			fill: 'var(--on)',
			'fill-opacity': 0.85,
		}),
	)
	return g
}

export function maxSplSvg(result: MaxSplSuccess): SVGSVGElement {
	const W = 640
	const H = 280
	const primary = maxSplPrimary(result)
	const primaryText = primary ? `${primary.formatted} ${primary.unit}` : '—'
	const splText = finite(result.listenerSpl) ? formatDb(result.listenerSpl) : '—'
	const spl1mText = finite(result.splAt1m) ? formatDb(result.splAt1m) : '—'
	const distText = finite(result.distance_m) ? formatDualLength(result.distance_m) : '—'
	const label = `Max SPL throw. Listening distance ${distText}. SPL at 1 m ${spl1mText} dB, at the seat ${splText} dB. Result ${primaryText}.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Max SPL', label),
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
			'THROW',
		),
	)

	const spk = { x: 86, y: 148 }
	const listenX = 548
	const listenY = 148
	const distM = finite(result.distance_m) && result.distance_m > 0 ? result.distance_m : 1
	const oneMRatio = clamp(1 / distM, 0.08, 0.28)
	const oneMX = spk.x + 28 + (listenX - spk.x - 28) * oneMRatio

	svg.append(speakerIcon(spk.x, spk.y))

	const mouthX = spk.x + 22
	const mouthH = 7
	const seatH = 32
	svg.append(
		svgEl('polygon', {
			points: `${mouthX},${spk.y - mouthH} ${listenX},${listenY - seatH} ${listenX},${listenY + seatH} ${mouthX},${spk.y + mouthH}`,
			fill: 'var(--accent)',
			'fill-opacity': 0.12,
			stroke: 'var(--accent)',
			'stroke-width': 1.2,
			'stroke-opacity': 0.55,
		}),
	)
	;[0.22, 0.45, 0.7].forEach((t, i) => {
		const x = mouthX + (listenX - mouthX) * t
		const h = mouthH + (seatH - mouthH) * t
		svg.append(
			svgEl('line', {
				x1: x,
				y1: spk.y - h,
				x2: x,
				y2: spk.y + h,
				stroke: i === 2 ? 'var(--on)' : 'var(--accent)',
				'stroke-width': 1.15,
				'stroke-opacity': clamp(0.8 - t * 0.45, 0.28, 0.8),
			}),
		)
	})

	svg.append(
		svgEl('line', {
			x1: oneMX,
			y1: 96,
			x2: oneMX,
			y2: 188,
			stroke: 'var(--accent)',
			'stroke-width': 1.1,
			'stroke-dasharray': '3 4',
		}),
		svgEl('circle', {
			cx: listenX,
			cy: listenY,
			r: 5,
			fill: 'var(--text)',
		}),
		svgEl('line', {
			x1: listenX,
			y1: listenY + 5,
			x2: listenX,
			y2: listenY + 18,
			stroke: 'var(--text)',
			'stroke-width': 1.4,
		}),
	)

	const dimY = 204
	svg.append(
		svgEl('line', {
			x1: spk.x + 18,
			y1: dimY,
			x2: listenX,
			y2: dimY,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: spk.x + 18,
			y1: dimY - 7,
			x2: spk.x + 18,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: listenX,
			y1: dimY - 7,
			x2: listenX,
			y2: dimY + 7,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl(
			'text',
			{
				x: (spk.x + 18 + listenX) / 2,
				y: dimY + 26,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				'text-anchor': 'middle',
				'data-visual-distance': '',
			},
			distText,
		),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: 104,
				y: 254,
				fill: 'var(--accent)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'start',
				'data-visual-spl-1m': '',
			},
			`${spl1mText} dB @ 1 m`,
		),
		svgEl(
			'text',
			{
				x: listenX,
				y: 254,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'middle',
				'data-visual-spl': '',
			},
			`${splText} dB`,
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
			primaryText,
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
			primary?.unit === 'W' ? 'Total amplifier watts' : 'Continuous SPL at distance',
		),
	)

	return svg
}

export function renderMaxSplVisual(form: HTMLFormElement, result: MaxSplSuccess | null): void {
	if (!result || !finite(result.listenerSpl) || !finite(result.distance_m) || result.distance_m <= 0) {
		showToolVisualEmpty(form)
		return
	}
	if (!maxSplPrimary(result)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, maxSplSvg(result))
}
