import { formatDb, formatFixed } from '../calcs/format.ts'
import type { GainMode, GainStagingSuccess } from '../calcs/gain-staging-dbu-dbfs.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

export type GainVisualLayout = {
	mode: GainMode
}

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

/** Same formatter and unit as the result card for each mode. */
export function gainStagingPrimary(
	result: GainStagingSuccess,
	mode: GainMode,
): { formatted: string; unit: string } | null {
	if (mode === 'analog-to-dbfs' && finite(result.dBfs)) {
		return { formatted: formatDb(result.dBfs), unit: 'dBFS' }
	}
	if (mode === 'v-to-dbu' && finite(result.dBu)) {
		return { formatted: formatDb(result.dBu), unit: 'dBu' }
	}
	if (mode === 'mic-pre' && finite(result.preampGainDb)) {
		return { formatted: formatDb(result.preampGainDb), unit: 'dB' }
	}
	if (mode === 'interconnect' && finite(result.balUnbalDb)) {
		return { formatted: formatDb(result.balUnbalDb), unit: 'dB' }
	}
	if (mode === 'ha-trim' && finite(result.deltaTrimDb)) {
		const value = result.yamahaCompensation ? 0 : result.deltaTrimDb
		return { formatted: formatDb(value), unit: 'dB' }
	}
	if (finite(result.vrms)) {
		return { formatted: formatFixed(result.vrms, 4), unit: 'Vrms' }
	}
	if (finite(result.dBu)) {
		return { formatted: formatDb(result.dBu), unit: 'dBu' }
	}
	return null
}

function subtitle(mode: GainMode): string {
	if (mode === 'analog-to-dbfs') return 'Analog level relative to FS'
	if (mode === 'v-to-dbu') return 'Vrms → dBu'
	if (mode === 'mic-pre') return 'Suggested preamp gain'
	if (mode === 'interconnect') return 'Interconnect gain change'
	if (mode === 'ha-trim') return 'Digital-trim change to hold the mix'
	return 'Vrms from dBu'
}

function appendPrimary(
	svg: SVGSVGElement,
	W: number,
	primary: string,
	mode: GainMode,
): void {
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
			primary,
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
			subtitle(mode),
		),
	)
}

function appendPanel(svg: SVGSVGElement, W: number, H: number): void {
	svg.append(
		svgEl('rect', {
			x: 16,
			y: 52,
			width: W - 32,
			height: H - 66,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
	)
}

function appendLadder(svg: SVGSVGElement, result: GainStagingSuccess): void {
	const dBu = result.dBu as number
	const fs = finite(result.fsDbu) ? result.fsDbu : dBu + 12
	const topDb = Math.max(fs, dBu) + 4
	const botDb = Math.min(dBu, 0) - 8
	const span = Math.max(topDb - botDb, 1)
	const meterX = 88
	const meterY = 100
	const meterW = 26
	const meterH = 118
	const yAt = (db: number) => meterY + ((topDb - db) / span) * meterH
	const fsY = clamp(yAt(fs), meterY, meterY + meterH)
	const analogY = clamp(yAt(dBu), meterY, meterY + meterH)
	const headTop = Math.min(fsY, analogY)
	const headBot = Math.max(fsY, analogY)

	svg.append(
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
			'LEVEL LADDER',
		),
		svgEl('rect', {
			x: meterX,
			y: meterY,
			width: meterW,
			height: meterH,
			rx: 3,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.6,
			'data-visual-meter': '',
		}),
	)

	if (headBot - headTop > 2) {
		svg.append(
			svgEl('rect', {
				x: meterX + 3,
				y: headTop,
				width: meterW - 6,
				height: headBot - headTop,
				rx: 2,
				fill: 'var(--on)',
				'fill-opacity': 0.28,
			}),
		)
	}

	svg.append(
		svgEl('line', {
			x1: meterX,
			y1: fsY,
			x2: meterX + meterW,
			y2: fsY,
			stroke: 'var(--on)',
			'stroke-width': 1.6,
			'data-visual-fs-tick': '',
		}),
		svgEl('line', {
			x1: meterX,
			y1: analogY,
			x2: meterX + meterW,
			y2: analogY,
			stroke: 'var(--accent)',
			'stroke-width': 1.6,
			'data-visual-analog-tick': '',
		}),
	)

	const labelX = meterX + meterW + 28
	const fsLabelY = fsY - 16
	const analogStackY = Math.max(analogY + 22, fsLabelY + 28)
	const dbfsY = analogStackY + 24
	const headY = analogStackY + (finite(result.dBfs) ? 48 : 24)

	svg.append(
		svgEl(
			'text',
			{
				x: labelX,
				y: fsLabelY,
				fill: 'var(--on)',
				'font-family': 'var(--mono)',
				'font-size': 13,
				'font-weight': 500,
				'data-visual-fs': '',
			},
			`FS ${formatDb(fs)} dBu`,
		),
		svgEl(
			'text',
			{
				x: labelX,
				y: analogStackY,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 14,
				'font-weight': 500,
				'data-visual-dbu': '',
			},
			`${formatDb(dBu)} dBu`,
		),
	)

	if (finite(result.dBfs)) {
		svg.append(
			svgEl(
				'text',
				{
					x: labelX,
					y: dbfsY,
					fill: 'var(--accent)',
					'font-family': 'var(--mono)',
					'font-size': 13,
					'data-visual-dbfs': '',
				},
				`${formatDb(result.dBfs)} dBFS`,
			),
		)
	}

	if (finite(result.headroomDb)) {
		svg.append(
			svgEl('line', {
				x1: meterX - 14,
				y1: headTop,
				x2: meterX - 14,
				y2: headBot,
				stroke: 'var(--on)',
				'stroke-width': 1.4,
			}),
			svgEl(
				'text',
				{
					x: labelX,
					y: headY,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 13,
					'data-visual-headroom': '',
				},
				`Headroom ${formatDb(result.headroomDb)} dB`,
			),
		)
	}

	svg.append(
		svgEl(
			'text',
			{
				x: 320,
				y: 272,
				fill: 'var(--text-muted)',
				'font-family': 'var(--mono)',
				'font-size': 12,
				'text-anchor': 'middle',
				'data-visual-align': '',
			},
			`+4 vs −10 dBV ${formatFixed(result.plus4VsMinus10Db, 2)} dB`,
		),
	)
}

function appendInterconnect(svg: SVGSVGElement, result: GainStagingSuccess): void {
	const gap = formatFixed(result.plus4VsMinus10Db, 2)
	const change = finite(result.balUnbalDb) ? `${formatDb(result.balUnbalDb)} dB` : ''
	svg.append(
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
			'REFERENCE ALIGNMENT',
		),
		svgEl('rect', {
			x: 80,
			y: 108,
			width: 140,
			height: 56,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--on)',
			'stroke-width': 1.5,
			'data-visual-plus4': '',
		}),
		svgEl(
			'text',
			{
				x: 150,
				y: 142,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'text-anchor': 'middle',
			},
			'+4 dBu',
		),
		svgEl('rect', {
			x: 420,
			y: 108,
			width: 140,
			height: 56,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.5,
		}),
		svgEl(
			'text',
			{
				x: 490,
				y: 142,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'text-anchor': 'middle',
			},
			'−10 dBV',
		),
		svgEl('line', {
			x1: 220,
			y1: 136,
			x2: 420,
			y2: 136,
			stroke: 'var(--accent)',
			'stroke-width': 1.6,
		}),
		svgEl(
			'text',
			{
				x: 320,
				y: 196,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 14,
				'text-anchor': 'middle',
				'data-visual-align': '',
			},
			`${gap} dB${change ? ` · interconnect ${change}` : ''}`,
		),
	)
}

function appendHaTrim(svg: SVGSVGElement, result: GainStagingSuccess): void {
	const ha = finite(result.deltaHaDb) ? formatDb(result.deltaHaDb) : '—'
	const trim = finite(result.deltaTrimDb)
		? formatDb(result.yamahaCompensation ? 0 : result.deltaTrimDb)
		: '—'
	svg.append(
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
			'HA VS TRIM',
		),
		svgEl('rect', {
			x: 80,
			y: 108,
			width: 200,
			height: 48,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.5,
			'data-visual-ha': '',
		}),
		svgEl(
			'text',
			{
				x: 180,
				y: 137,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'text-anchor': 'middle',
			},
			`HA ${ha} dB`,
		),
		svgEl('rect', {
			x: 360,
			y: 108,
			width: 200,
			height: 48,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--on)',
			'stroke-width': 1.5,
		}),
		svgEl(
			'text',
			{
				x: 460,
				y: 137,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 16,
				'text-anchor': 'middle',
				'data-visual-trim': '',
			},
			`Trim ${trim} dB`,
		),
		svgEl(
			'text',
			{
				x: 320,
				y: 196,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'text-anchor': 'middle',
			},
			result.yamahaCompensation ? 'Compensation on · network level holds' : 'Suggested trim to hold the mix',
		),
	)
}

export function gainStagingSvg(result: GainStagingSuccess, layout: GainVisualLayout): SVGSVGElement {
	const W = 640
	const H = 300
	const primary = gainStagingPrimary(result, layout.mode)
	const primaryText = primary ? `${primary.formatted} ${primary.unit}` : '—'
	const bits = [
		finite(result.dBu) ? `${formatDb(result.dBu)} dBu` : null,
		finite(result.dBfs) ? `${formatDb(result.dBfs)} dBFS` : null,
		finite(result.headroomDb) ? `headroom ${formatDb(result.headroomDb)} dB` : null,
		`+4 vs −10 dBV ${formatFixed(result.plus4VsMinus10Db, 2)} dB`,
	].filter(Boolean)
	const label = `Gain staging. ${bits.join('. ')}. Result ${primaryText}.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Gain staging', label),
	)

	appendPanel(svg, W, H)
	appendPrimary(svg, W, primaryText, layout.mode)

	if (finite(result.dBu)) {
		appendLadder(svg, result)
	} else if (layout.mode === 'ha-trim') {
		appendHaTrim(svg, result)
	} else {
		appendInterconnect(svg, result)
	}

	return svg
}

export function renderGainStagingVisual(
	form: HTMLFormElement,
	result: GainStagingSuccess | null,
	layout: GainVisualLayout = { mode: 'analog-to-dbfs' },
): void {
	if (!result) {
		showToolVisualEmpty(form)
		return
	}
	if (!gainStagingPrimary(result, layout.mode)) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, gainStagingSvg(result, layout))
}
