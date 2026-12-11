import { formatFixed } from '../calcs/format.ts'
import type { PhantomRow, PhantomSuccess } from '../calcs/phantom-budget.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const MAX_ROWS = 6
const MIN_SEG = 72
const GAP = 10

export type PhantomVisualLayout = {
	rows: PhantomRow[]
}

function finite(value: number | null | undefined): value is number {
	return value != null && Number.isFinite(value)
}

function clamp(n: number, lo: number, hi: number): number {
	if (!Number.isFinite(n)) return lo
	return Math.min(Math.max(n, lo), hi)
}

function rowDraw(row: PhantomRow): number {
	return row.mA * row.count
}

export function phantomBudgetSvg(result: PhantomSuccess, layout: PhantomVisualLayout): SVGSVGElement {
	const W = 640
	const H = 280
	const totalText = formatFixed(result.totalMa, 1)
	const rows = layout.rows.filter((row) => finite(row.mA) && finite(row.count) && row.count >= 1).slice(0, MAX_ROWS)
	const extra = layout.rows.length > MAX_ROWS ? layout.rows.length - MAX_ROWS : 0
	const draws = rows.map((row) => rowDraw(row))
	const bits = rows.map((row, i) => `${row.label || `Row ${i + 1}`} ${formatFixed(draws[i] ?? 0, 1)} mA`)
	const budgetBit =
		result.budgetMa === null
			? 'Supply budget left empty (not assumed 500 mA).'
			: `Budget ${formatFixed(result.budgetMa, 1)} mA, remaining ${formatFixed(result.remainingMa ?? 0, 1)} mA.`
	const label = `Phantom power budget. ${bits.join(', ') || 'no devices'}. Total ${totalText} mA. ${budgetBit}`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Phantom power budget', label),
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
			'DEVICES',
		),
	)

	const left = 36
	const right = 604
	const inner = right - left
	const barY = 108
	const barH = 36
	const n = Math.max(rows.length, 1)
	const weightSum = draws.reduce((a, b) => a + Math.max(b, 0), 0)
	const gaps = Math.max(n - 1, 0) * GAP
	const usable = Math.max(inner - gaps, MIN_SEG)
	const widths =
		weightSum > 0 && rows.length > 0
			? draws.map((w) => Math.max((Math.max(w, 0) / weightSum) * usable, MIN_SEG))
			: Array.from({ length: n }, () => usable / n)
	const widthSum = widths.reduce((a, b) => a + b, 0)
	const scale = widthSum > 0 ? (inner - gaps) / widthSum : 1
	const drawW = widths.map((w) => clamp(w * scale, MIN_SEG * 0.75, inner))

	const hasBudget = finite(result.budgetMa)
	const visualMax = hasBudget ? Math.max(result.totalMa, result.budgetMa ?? 0, 1) : Math.max(result.totalMa, 1)
	const budgetX =
		hasBudget && visualMax > 0 ? left + clamp((result.budgetMa ?? 0) / visualMax, 0.08, 0.96) * inner : null

	svg.append(
		svgEl('rect', {
			x: left,
			y: barY,
			width: inner,
			height: barH,
			rx: 4,
			fill: 'var(--surface)',
			stroke: 'var(--border)',
			'stroke-width': 1.2,
			'data-visual-track': '',
		}),
	)

	let x = left
	rows.forEach((row, i) => {
		const w = drawW[i] ?? MIN_SEG
		const accent = i === 0
		const draw = draws[i] ?? 0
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
				'data-visual-bar': '',
			}),
			svgEl(
				'text',
				{
					x: x + w / 2,
					y: barY + barH + 26,
					fill: accent ? 'var(--on)' : 'var(--accent)',
					'font-family': 'var(--sans)',
					'font-size': 12,
					'font-weight': 600,
					'text-anchor': 'middle',
				},
				row.label || `Row ${i + 1}`,
			),
			svgEl(
				'text',
				{
					x: x + w / 2,
					y: barY + barH + 48,
					fill: 'var(--result)',
					'font-family': 'var(--mono)',
					'font-size': 13,
					'text-anchor': 'middle',
					'data-visual-device': '',
				},
				`${formatFixed(draw, 1)} mA`,
			),
		)
		x += w + GAP
	})

	if (budgetX != null) {
		svg.append(
			svgEl('line', {
				x1: budgetX,
				y1: barY - 10,
				x2: budgetX,
				y2: barY + barH + 10,
				stroke: 'var(--on)',
				'stroke-width': 1.6,
				'data-visual-budget-tick': '',
			}),
		)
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
				`+${extra} row(s)`,
			),
		)
	}

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: 232,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'text-anchor': 'middle',
				'data-visual-remaining': '',
			},
			budgetBit,
		),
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
			`${totalText} mA`,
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
			'Total phantom current (Σ mA × count)',
		),
	)

	return svg
}

export function renderPhantomBudgetVisual(
	form: HTMLFormElement,
	result: PhantomSuccess | null,
	layout: PhantomVisualLayout = { rows: [] },
): void {
	if (!result || !finite(result.totalMa) || layout.rows.length === 0) {
		showToolVisualEmpty(form)
		return
	}
	if (layout.rows.some((row) => !finite(row.mA) || !finite(row.count))) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, phantomBudgetSvg(result, layout))
}
