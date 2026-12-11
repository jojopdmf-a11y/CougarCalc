import { formatOhms } from '../calcs/format.ts'
import type { ImpedanceMode, SpeakerImpedanceSuccess } from '../calcs/speaker-impedance.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const MAX_LOADS = 6
const ICON_W = 48
const ICON_H = 40

export type ImpedanceVisualLayout = {
	impedances: number[]
}

function cabinetIcon(x: number, y: number, accent: boolean): SVGGElement {
	const g = svgEl('g', {})
	g.append(
		svgEl('rect', {
			x: x - ICON_W / 2,
			y: y - ICON_H / 2,
			width: ICON_W,
			height: ICON_H,
			rx: 4,
			fill: 'var(--surface)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.6,
			'data-visual-cabinet': '',
		}),
		svgEl('circle', {
			cx: x,
			cy: y - 1,
			r: 10,
			fill: 'var(--surface-2)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.2,
		}),
		svgEl('circle', {
			cx: x,
			cy: y - 1,
			r: 3.5,
			fill: accent ? 'var(--on)' : 'var(--accent)',
			'fill-opacity': 0.85,
		}),
	)
	return g
}

function loadLabel(x: number, y: number, zText: string): SVGTextElement {
	return svgEl(
		'text',
		{
			x,
			y,
			fill: 'var(--result)',
			'font-family': 'var(--mono)',
			'font-size': 13,
			'font-weight': 500,
			'text-anchor': 'middle',
			'data-visual-load': '',
		},
		zText,
	)
}

function modeTitle(mode: ImpedanceMode): string {
	if (mode === 'series') return 'Series wiring'
	if (mode === 'bridged') return 'Bridged speakON'
	return 'Parallel wiring'
}

function loadXs(n: number, left: number, right: number): number[] {
	if (n <= 1) return [(left + right) / 2]
	const inset = ICON_W / 2 + 8
	const span = right - left - inset * 2
	return Array.from({ length: n }, (_, i) => left + inset + (span * i) / (n - 1))
}

export function speakerImpedanceSvg(
	result: SpeakerImpedanceSuccess,
	layout: ImpedanceVisualLayout,
): SVGSVGElement {
	const W = 640
	const H = 268
	const totalText = formatOhms(result.zLoad)
	const loads = layout.impedances.filter((z) => Number.isFinite(z) && z > 0).slice(0, MAX_LOADS)
	const loadLabels = loads.map((z) => `${formatOhms(z)} Ω`)
	const extra = layout.impedances.length > MAX_LOADS ? layout.impedances.length - MAX_LOADS : 0
	const ch =
		result.zPerChannel != null && Number.isFinite(result.zPerChannel)
			? ` Bridged Z_ch ${formatOhms(result.zPerChannel)} Ω.`
			: ''
	const label = `Speaker ${result.mode} wiring. Cabinets ${loadLabels.join(', ') || '—'}. Z_load ${totalText} Ω.${ch}`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Speaker impedance', label),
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
	)

	const n = Math.max(loads.length, 1)
	const xs = loadXs(n, 72, 568)

	if (result.mode === 'parallel') {
		const topY = 100
		const iconY = 142
		const botY = 184
		const labelY = 220
		svg.append(
			svgEl('line', {
				x1: 72,
				y1: topY,
				x2: 568,
				y2: topY,
				stroke: 'var(--accent)',
				'stroke-width': 2.2,
				'stroke-linecap': 'round',
			}),
			svgEl('line', {
				x1: 72,
				y1: botY,
				x2: 568,
				y2: botY,
				stroke: 'var(--accent)',
				'stroke-width': 2.2,
				'stroke-linecap': 'round',
			}),
		)
		loads.forEach((z, i) => {
			const cx = xs[i]
			const iconTop = iconY - ICON_H / 2
			const iconBot = iconY + ICON_H / 2
			svg.append(
				svgEl('line', {
					x1: cx,
					y1: topY,
					x2: cx,
					y2: iconTop,
					stroke: 'var(--accent)',
					'stroke-width': 1.4,
				}),
				svgEl('line', {
					x1: cx,
					y1: iconBot,
					x2: cx,
					y2: botY,
					stroke: 'var(--accent)',
					'stroke-width': 1.4,
				}),
				cabinetIcon(cx, iconY, i === 0),
				loadLabel(cx, labelY, `${formatOhms(z)} Ω`),
			)
		})
	} else {
		const iconY = 136
		const labelY = 188
		svg.append(
			svgEl('line', {
				x1: 72,
				y1: iconY,
				x2: 568,
				y2: iconY,
				stroke: 'var(--accent)',
				'stroke-width': 2.2,
				'stroke-linecap': 'round',
			}),
		)
		loads.forEach((z, i) => {
			const cx = xs[i]
			svg.append(cabinetIcon(cx, iconY, i === 0), loadLabel(cx, labelY, `${formatOhms(z)} Ω`))
		})
		if (result.mode === 'bridged' && result.zPerChannel != null && Number.isFinite(result.zPerChannel)) {
			svg.append(
				svgEl(
					'text',
					{
						x: W / 2,
						y: 214,
						fill: 'var(--on)',
						'font-family': 'var(--mono)',
						'font-size': 13,
						'text-anchor': 'middle',
					},
					`Z_ch ${formatOhms(result.zPerChannel)} Ω`,
				),
			)
		}
	}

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
				`+${extra} cabinet(s)`,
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
			`${totalText} Ω`,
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
			modeTitle(result.mode),
		),
	)

	return svg
}

export function renderSpeakerImpedanceVisual(
	form: HTMLFormElement,
	result: SpeakerImpedanceSuccess | null,
	layout: ImpedanceVisualLayout = { impedances: [] },
): void {
	if (!result || !Number.isFinite(result.zLoad) || result.zLoad <= 0) {
		showToolVisualEmpty(form)
		return
	}
	const loads = layout.impedances.filter((z) => Number.isFinite(z) && z > 0)
	if (loads.length === 0) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, speakerImpedanceSvg(result, { impedances: loads }))
}
