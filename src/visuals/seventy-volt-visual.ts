import { formatFixed } from '../calcs/format.ts'
import type { SeventyVoltSuccess } from '../calcs/seventy-volt.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const MAX_ROWS = 4
const MAX_ICONS = 3

function speakerIcon(x: number, y: number, accent: boolean): SVGGElement {
	const g = svgEl('g', {})
	g.append(
		svgEl('rect', {
			x: x - 16,
			y: y - 18,
			width: 32,
			height: 28,
			rx: 3,
			fill: 'var(--surface)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.5,
			'data-visual-speaker': '',
		}),
		svgEl('circle', {
			cx: x,
			cy: y - 6,
			r: 7,
			fill: 'var(--surface-2)',
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1.15,
		}),
		svgEl('polygon', {
			points: `${x - 8},${y + 12} ${x + 8},${y + 12} ${x + 12},${y + 22} ${x - 12},${y + 22}`,
			fill: accent ? 'var(--on)' : 'var(--accent)',
			'fill-opacity': 0.35,
			stroke: accent ? 'var(--on)' : 'var(--accent)',
			'stroke-width': 1,
		}),
	)
	return g
}

export function seventyVoltSvg(result: SeventyVoltSuccess): SVGSVGElement {
	const W = 640
	const H = 280
	const wattsText = formatFixed(result.totalWatts, 1)
	const voltageText = formatFixed(result.voltage, 1)
	const tapBits = result.rows
		.filter((row) => Number.isFinite(row.watts) && Number.isFinite(row.count))
		.map((row) => `${formatFixed(row.watts, 1)} W × ${row.count}`)
	const label = `70 V distributed line, ${voltageText} V. Taps ${tapBits.join(', ') || 'none'}. Total ${wattsText} W.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('70 V tap', label),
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
			'CONSTANT-VOLTAGE LINE',
		),
	)

	const ampX = 78
	const ampY = 136
	svg.append(
		svgEl('rect', {
			x: ampX - 38,
			y: ampY - 28,
			width: 76,
			height: 56,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.7,
		}),
		svgEl(
			'text',
			{
				x: ampX,
				y: ampY - 6,
				fill: 'var(--accent)',
				'font-family': 'var(--mono)',
				'font-size': 14,
				'font-weight': 500,
				'text-anchor': 'middle',
			},
			`${voltageText} V`,
		),
		svgEl(
			'text',
			{
				x: ampX,
				y: ampY + 14,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'text-anchor': 'middle',
			},
			'Amp',
		),
	)

	const busX1 = ampX + 38
	const busX2 = 604
	const busY = ampY
	svg.append(
		svgEl('line', {
			x1: busX1,
			y1: busY,
			x2: busX2,
			y2: busY,
			stroke: 'var(--accent)',
			'stroke-width': 3.2,
			'stroke-linecap': 'round',
		}),
		svgEl('line', {
			x1: busX1,
			y1: busY + 8,
			x2: busX2,
			y2: busY + 8,
			stroke: 'var(--accent)',
			'stroke-width': 1.3,
			'stroke-opacity': 0.4,
			'stroke-linecap': 'round',
		}),
	)

	const rows = result.rows.filter((row) => Number.isFinite(row.watts) && Number.isFinite(row.count) && row.count >= 1)
	const shown = rows.slice(0, MAX_ROWS)
	const n = Math.max(shown.length, 1)
	const span = busX2 - busX1 - 36
	shown.forEach((row, i) => {
		const cx = busX1 + 28 + (span * (i + 0.5)) / n
		const icons = Math.min(Math.max(row.count, 1), MAX_ICONS)
		const accent = i === 0
		svg.append(
			svgEl('line', {
				x1: cx,
				y1: busY,
				x2: cx,
				y2: 164,
				stroke: accent ? 'var(--on)' : 'var(--accent)',
				'stroke-width': 1.5,
			}),
			svgEl('rect', {
				x: cx - 14,
				y: 156,
				width: 28,
				height: 16,
				rx: 2,
				fill: 'var(--surface)',
				stroke: accent ? 'var(--on)' : 'var(--accent)',
				'stroke-width': 1.2,
			}),
			svgEl(
				'text',
				{
					x: cx,
					y: 168,
					fill: accent ? 'var(--on)' : 'var(--accent)',
					'font-family': 'var(--sans)',
					'font-size': 9,
					'font-weight': 600,
					'text-anchor': 'middle',
				},
				'TAP',
			),
		)

		const startX = cx - ((icons - 1) * 38) / 2
		for (let k = 0; k < icons; k++) {
			svg.append(speakerIcon(startX + k * 38, 198, accent))
		}

		const tapWatts = formatFixed(row.watts, 1)
		const countNote = row.count > icons ? ` × ${row.count}` : row.count > 1 ? ` × ${row.count}` : ''
		svg.append(
			svgEl(
				'text',
				{
					x: cx,
					y: 244,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 12,
					'text-anchor': 'middle',
					'data-visual-tap': '',
				},
				`${tapWatts} W${countNote}`,
			),
		)
	})

	if (rows.length > MAX_ROWS) {
		svg.append(
			svgEl(
				'text',
				{
					x: busX2,
					y: 74,
					fill: 'var(--text-muted)',
					'font-family': 'var(--sans)',
					'font-size': 11,
					'text-anchor': 'end',
				},
				`+${rows.length - MAX_ROWS} tap row(s)`,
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
			`${wattsText} W`,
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
			`${voltageText} V distributed load`,
		),
	)

	return svg
}

export function renderSeventyVoltVisual(form: HTMLFormElement, result: SeventyVoltSuccess | null): void {
	if (
		!result ||
		!Number.isFinite(result.totalWatts) ||
		!Number.isFinite(result.voltage) ||
		result.totalWatts <= 0
	) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, seventyVoltSvg(result))
}
