import { formatInches } from '../calcs/format.ts'
import { DUNCAN_HUMBUCKER_IN, DUNCAN_TREMBUCKER_IN, type PickupSuccess } from '../calcs/pickup-poles.ts'
import { svgEl, svgTitleDesc } from './svg.ts'
import { showToolVisualEmpty, showToolVisualSvg } from './tool-visual.ts'

const POLES = 6

export function pickupPolesSvg(result: PickupSuccess): SVGSVGElement {
	const W = 640
	const H = 256
	const spanText = formatInches(result.eToE_in)
	const rec =
		result.suggestion === 'trembucker'
			? 'Trembucker'
			: result.suggestion === 'humbucker'
				? 'Humbucker'
				: 'Measure at the bridge'
	const label = `Pickup pole spacing. Measured E-to-E ${spanText} in. Duncan ${formatInches(DUNCAN_HUMBUCKER_IN)} in / ${formatInches(DUNCAN_TREMBUCKER_IN)} in. ${rec}.`

	const svg = svgEl(
		'svg',
		{
			class: 'tool-visual-svg',
			viewBox: `0 0 ${W} ${H}`,
			role: 'img',
			'aria-label': label,
			focusable: 'false',
		},
		...svgTitleDesc('Pickup pole spacing', label),
	)

	svg.append(
		svgEl('rect', {
			x: 16,
			y: 16,
			width: 608,
			height: 224,
			rx: 8,
			fill: 'var(--surface-2)',
			stroke: 'var(--border)',
			'stroke-width': 1,
		}),
		svgEl(
			'text',
			{
				x: 36,
				y: 40,
				fill: 'var(--text-muted)',
				'font-family': 'var(--sans)',
				'font-size': 11,
				'letter-spacing': '0.08em',
			},
			'HUMBUCKER FACE',
		),
		svgEl(
			'text',
			{
				x: 604,
				y: 40,
				fill: 'var(--on)',
				'font-family': 'var(--sans)',
				'font-size': 12,
				'font-weight': 600,
				'text-anchor': 'end',
			},
			rec,
		),
	)

	const bodyX = 90
	const bodyY = 58
	const bodyW = 460
	const bodyH = 108
	svg.append(
		svgEl('rect', {
			x: bodyX,
			y: bodyY,
			width: bodyW,
			height: bodyH,
			rx: 14,
			fill: 'var(--surface)',
			stroke: 'var(--accent)',
			'stroke-width': 1.8,
		}),
	)

	const measured = Number.isFinite(result.eToE_in) && result.eToE_in > 0 ? result.eToE_in : DUNCAN_TREMBUCKER_IN
	const ref = Math.max(DUNCAN_TREMBUCKER_IN, measured)
	const ratio = measured / ref
	const clamped = Math.min(Math.max(ratio, 0.72), 1)
	const poleSpan = 360 * clamped
	const poleLeft = bodyX + (bodyW - poleSpan) / 2
	const rows = [bodyY + 34, bodyY + 74]

	for (const cy of rows) {
		for (let i = 0; i < POLES; i++) {
			const cx = poleLeft + (poleSpan * i) / (POLES - 1)
			svg.append(
				svgEl('circle', {
					cx,
					cy,
					r: 9,
					fill: 'var(--bg)',
					stroke: i === 0 || i === POLES - 1 ? 'var(--on)' : 'var(--accent)',
					'stroke-width': 1.5,
				}),
				svgEl('circle', {
					cx,
					cy,
					r: 3.2,
					fill: i === 0 || i === POLES - 1 ? 'var(--on)' : 'var(--accent)',
					'fill-opacity': 0.85,
				}),
			)
		}
	}

	const x0 = poleLeft
	const x1 = poleLeft + poleSpan
	const dimY = bodyY + bodyH + 22
	svg.append(
		svgEl('line', {
			x1: x0,
			y1: dimY,
			x2: x1,
			y2: dimY,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: x0,
			y1: dimY - 6,
			x2: x0,
			y2: dimY + 6,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
		svgEl('line', {
			x1: x1,
			y1: dimY - 6,
			x2: x1,
			y2: dimY + 6,
			stroke: 'var(--on)',
			'stroke-width': 1.4,
		}),
	)

	svg.append(
		svgEl(
			'text',
			{
				x: W / 2,
				y: H - 16,
				fill: 'var(--result)',
				'font-family': 'var(--mono)',
				'font-size': 18,
				'font-weight': 500,
				'text-anchor': 'middle',
				'data-visual-primary': '',
			},
			`${spanText} in`,
		),
	)

	return svg
}

export function renderPickupPolesVisual(form: HTMLFormElement, result: PickupSuccess | null): void {
	if (!result || !Number.isFinite(result.eToE_in) || result.eToE_in <= 0) {
		showToolVisualEmpty(form)
		return
	}
	showToolVisualSvg(form, pickupPolesSvg(result))
}
