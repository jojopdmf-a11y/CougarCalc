import { formatOhms } from '../calcs/format.ts'
import type { ImpedanceMode, SpeakerImpedanceSuccess } from '../calcs/speaker-impedance.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const MAX_LOADS = 6

export type ImpedanceVisualLayout = {
	impedances: number[]
}

function cabinetBox(x: number, y: number, zText: string, accent: boolean): SVGGElement {
	const g = svgEl('g', {})
	g.append(
		svgEl('rect', {
			x: x - 36,
			y: y - 22,
			width: 72,
			height: 44,
			rx: 4,
			fill: 'var(--surface)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.6,
		}),
		svgEl('circle', {
			cx: x - 14,
			cy: y,
			r: 8,
			fill: 'var(--surface-2)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.1,
		}),
		svgEl(
			'text',
			{
				x: x + 12,
				y: y + 5,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-load': '',
			},
			zText,
		),
	)
	return g
}

function modeTitle(mode: ImpedanceMode): string {
	if (mode === 'series') return 'Series wiring'
	if (mode === 'bridged') return 'Bridged speakON'
	return 'Parallel wiring'
}

export function speakerImpedanceSvg(
	result: SpeakerImpedanceSuccess,
	layout: ImpedanceVisualLayout,
): SVGSVGElement {
	const W = 640
	const H = 260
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
			height: 192,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
	)

	const n = Math.max(loads.length, 1)
	if (result.mode === 'parallel') {
		const left = 88
		const right = 552
		const topY = 108
		const botY = 196
		svg.append(
			svgEl('line', {
				x1: left,
				y1: topY,
				x2: right,
				y2: topY,
				stroke: 'var(--accent)',
				'stroke-width': 2.2,
				'stroke-linecap': 'round',
			}),
			svgEl('line', {
				x1: left,
				y1: botY,
				x2: right,
				y2: botY,
				stroke: 'var(--accent)',
				'stroke-width': 2.2,
				'stroke-linecap': 'round',
			}),
		)
		loads.forEach((z, i) => {
			const x = left + 56 + ((right - left - 112) * i) / Math.max(n - 1, 1)
			const cx = n === 1 ? (left + right) / 2 : x
			svg.append(
				svgEl('line', {
					x1: cx,
					y1: topY,
					x2: cx,
					y2: 130,
					stroke: 'var(--accent)',
					'stroke-width': 1.4,
				}),
				svgEl('line', {
					x1: cx,
					y1: 174,
					x2: cx,
					y2: botY,
					stroke: 'var(--accent)',
					'stroke-width': 1.4,
				}),
				cabinetBox(cx, 152, `${formatOhms(z)} Ω`, i === 0),
			)
		})
	} else {
		const y = 150
		const left = 72
		const right = 568
		const span = right - left
		svg.append(
			svgEl('line', {
				x1: left,
				y1: y,
				x2: right,
				y2: y,
				stroke: 'var(--accent)',
				'stroke-width': 2.2,
				'stroke-linecap': 'round',
			}),
		)
		loads.forEach((z, i) => {
			const x = left + 48 + ((span - 96) * (i + 0.5)) / n
			svg.append(cabinetBox(x, y, `${formatOhms(z)} Ω`, i === 0))
		})
		if (result.mode === 'bridged' && result.zPerChannel != null && Number.isFinite(result.zPerChannel)) {
			svg.append(
				svgEl(
					'text',
					{
						x: W / 2,
						y: 204,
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
