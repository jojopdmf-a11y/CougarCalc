import { formatDb, formatFixed } from '../calcs/format.ts'
import type { CableLossSuccess } from '../calcs/speaker-cable-loss.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

export function speakerCableLossSvg(result: CableLossSuccess): SVGSVGElement {
	const W = 640
	const H = 248
	const dbText = formatDb(result.attenDb)
	const lengthText = `${formatFixed(result.length_ft, 2)} ft`
	const gaugeText = result.awg ? `${result.awg} AWG` : 'custom DCR'
	const remainingPct = formatFixed(100 - result.powerShortfallPct, 2)
	const ratio = Number.isFinite(result.voltageRatio) ? Math.min(Math.max(result.voltageRatio * result.voltageRatio, 0), 1) : 0
	const label = `Speaker cable run. ${lengthText}, ${gaugeText}. Voltage attenuation ${dbText} dB. Power reaching the speaker ${remainingPct}%.`

	const amp = { x: 86, y: 138 }
	const spk = { x: 554, y: 138 }
	const cableY = 138

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Speaker cable loss', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: 608,
			height: 180,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
	)

	const sag = 10
	svg.append(
		svgEl('path', {
			d: `M ${amp.x + 34} ${cableY} C ${amp.x + 110} ${cableY + sag}, ${spk.x - 110} ${cableY + sag}, ${spk.x - 40} ${cableY}`,
			fill: 'none',
			stroke: 'var(--accent)',
			'stroke-width': 3.2,
			'stroke-linecap': 'round',
		}),
		svgEl('path', {
			d: `M ${amp.x + 34} ${cableY + 6} C ${amp.x + 110} ${cableY + sag + 6}, ${spk.x - 110} ${cableY + sag + 6}, ${spk.x - 40} ${cableY + 6}`,
			fill: 'none',
			stroke: 'var(--accent)',
			'stroke-width': 1.4,
			'stroke-opacity': 0.45,
			'stroke-linecap': 'round',
		}),
	)

	svg.append(
		svgEl('rect', {
			x: amp.x - 34,
			y: amp.y - 38,
			width: 68,
			height: 64,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.6,
		}),
		svgEl('rect', {
			x: amp.x - 18,
			y: amp.y - 22,
			width: 36,
			height: 10,
			rx: 1,
			fill: 'var(--surface-2)',
			stroke: 'var(--on)',
			'stroke-width': 1,
		}),
		svgEl(
			'text',
			{
				x: amp.x,
				y: amp.y + 42,
				fill: 'var(--accent)',
				'font-family': 'var(--sans)',
				'font-size': 13,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			'Amp',
		),
	)

	svg.append(
		svgEl('rect', {
			x: spk.x - 28,
			y: spk.y - 36,
			width: 56,
			height: 60,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--on)',
			'stroke-width': 1.6,
		}),
		svgEl('circle', {
			cx: spk.x,
			cy: spk.y - 4,
			r: 12,
			fill: 'var(--surface-2)',
			stroke: 'var(--on)',
			'stroke-width': 1.3,
		}),
		svgEl(
			'text',
			{
				x: spk.x,
				y: spk.y + 42,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 13,
				'font-weight': 600,
				'text-anchor': 'middle',
			},
			'Speaker',
		),
	)

	const midX = (amp.x + spk.x) / 2
	svg.append(
		svgEl(
			'text',
			{
				x: midX,
				y: 92,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 14,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-length': '',
			},
			lengthText,
		),
		svgEl(
			'text',
			{
				x: midX,
				y: 110,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'text-anchor': 'middle',
				'data-visual-gauge': '',
			},
			gaugeText,
		),
	)

	const barX = 200
	const barY = 196
	const barW = 240
	const barH = 10
	const fillW = Math.max(barW * ratio, ratio > 0 ? 2 : 0)
	svg.append(
		svgEl(
			'text',
			{
				x: barX,
				y: barY - 8,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
			},
			'Power at speaker',
		),
		svgEl('rect', {
			x: barX,
			y: barY,
			width: barW,
			height: barH,
			rx: 2,
			fill: 'var(--surface)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
		svgEl('rect', {
			x: barX,
			y: barY,
			width: fillW,
			height: barH,
			rx: 2,
			fill: 'var(--on)',
			'fill-opacity': 0.9,
		}),
		svgEl(
			'text',
			{
				x: barX + barW + 10,
				y: barY + 9,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				'data-visual-power': '',
			},
			`${remainingPct}%`,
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
			`${dbText} dB`,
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
			'Voltage attenuation',
		),
	)

	return svg
}

export function renderSpeakerCableLossVisual(form: HTMLFormElement, result: CableLossSuccess | null): void {
	if (!result || !Number.isFinite(result.attenDb) || !Number.isFinite(result.length_ft) || !Number.isFinite(result.powerShortfallPct)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, speakerCableLossSvg(result))
}
