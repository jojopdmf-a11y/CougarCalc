// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { computeFretPositions, formatScaleDisplay } from '../calcs/fret-position.ts'
import { computeSpeakerDelay, formatDelayMsDisplay } from '../calcs/speaker-delay.ts'
import FretPage from '../pages/guitar-building/fret-position-calculator/index.tsx'
import DelayPage from '../pages/audio-live-sound/speaker-delay/index.tsx'
import { fretPositionSvg } from './fret-position-visual.ts'
import { speakerDelaySvg } from './speaker-delay-visual.ts'

let root: Root | null = null

afterEach(() => {
	act(() => {
		root?.unmount()
	})
	root = null
	document.body.innerHTML = ''
})

function mount(node: ReactNode): HTMLDivElement {
	const el = document.createElement('div')
	document.body.appendChild(el)
	root = createRoot(el)
	act(() => {
		root?.render(<MemoryRouter initialEntries={['/tool/']}>{node}</MemoryRouter>)
	})
	return el
}

function typeInto(el: HTMLDivElement, selector: string, value: string) {
	const input = el.querySelector<HTMLInputElement>(selector)
	if (!input) throw new Error(`missing ${selector}`)
	input.value = value
	input.dispatchEvent(new Event('input', { bubbles: true }))
}

describe('live tool visuals', () => {
	it('fret position draws the worked example and matches the result card', () => {
		const el = mount(<FretPage />)
		const result = computeFretPositions({ scale: 25.5, scaleUnit: 'in', fretCount: 22 })
		if (!result.ok) throw new Error('fret example failed')
		const formatted = formatScaleDisplay(result.twelfthFret, result.scaleUnit)
		const card = el.querySelector('[data-twelfth]')?.textContent ?? ''
		const visual = el.querySelector('[data-tool-visual]')
		const primary = visual?.querySelector('[data-visual-primary]')?.textContent ?? ''
		expect(visual?.querySelector('svg[role="img"]')).toBeTruthy()
		expect(card).toContain(formatted)
		expect(primary).toBe(`${formatted} ${result.scaleUnit}`)
		expect(visual?.textContent).toContain(formatted)
		expect(visual?.querySelector('svg')?.getAttribute('aria-label') ?? '').toContain(formatted)
		expect(el.textContent).not.toMatch(/NaN/)
	})

	it('speaker delay draws the worked example and matches the result card', () => {
		const el = mount(<DelayPage />)
		const result = computeSpeakerDelay({
			pathA: 30,
			pathB: 20,
			lengthUnit: 'm',
			temperature: 20,
			temperatureUnit: 'C',
			haasMs: 0,
			sampleRate: 48000,
		})
		if (!result.ok) throw new Error('delay example failed')
		const formatted = formatDelayMsDisplay(result.t_set)
		const card = el.querySelector('[data-delay-ms]')?.textContent ?? ''
		const visual = el.querySelector('[data-tool-visual]')
		const primary = visual?.querySelector('[data-visual-primary]')?.textContent ?? ''
		expect(visual?.querySelector('svg[role="img"]')).toBeTruthy()
		expect(card).toContain(formatted)
		expect(primary).toBe(`${formatted} ms`)
		expect(visual?.textContent).toContain(formatted)
		expect(visual?.querySelector('svg')?.getAttribute('aria-label') ?? '').toContain(formatted)
		expect(el.textContent).not.toMatch(/NaN/)
	})

	it('Start blank shows a placeholder and does not crash either visual', () => {
		for (const Page of [FretPage, DelayPage]) {
			const el = mount(<Page />)
			const blank = el.querySelector<HTMLButtonElement>('[data-start-blank]')
			expect(blank).toBeTruthy()
			act(() => {
				blank?.click()
			})
			const visual = el.querySelector('[data-tool-visual]')
			expect(visual?.getAttribute('data-state')).toBe('empty')
			expect(visual?.querySelector('svg')).toBeNull()
			expect(visual?.querySelector('[data-tool-visual-empty]')?.textContent?.length).toBeGreaterThan(0)
			expect(el.textContent).not.toMatch(/NaN/)
			act(() => {
				root?.unmount()
			})
			root = null
			document.body.innerHTML = ''
		}
	})

	it('typing updates the fret visual from the same compute as the card', () => {
		const el = mount(<FretPage />)
		typeInto(el, '#scale-length', '650')
		const unit = el.querySelector<HTMLSelectElement>('#scale-unit')
		if (!unit) throw new Error('missing unit')
		unit.value = 'mm'
		unit.dispatchEvent(new Event('change', { bubbles: true }))
		const result = computeFretPositions({ scale: 650, scaleUnit: 'mm', fretCount: 22 })
		if (!result.ok) throw new Error('650 mm example failed')
		const formatted = formatScaleDisplay(result.twelfthFret, 'mm')
		expect(el.querySelector('[data-twelfth]')?.textContent).toContain(formatted)
		expect(el.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatted} mm`)
	})

	it('SVG builders refuse to emit NaN for a successful result', () => {
		const fret = computeFretPositions({ scale: 25.5, scaleUnit: 'in', fretCount: 22 })
		if (!fret.ok) throw new Error('fret example failed')
		const fretSvg = fretPositionSvg(fret)
		expect(fretSvg.outerHTML).not.toMatch(/NaN/)
		expect(fretSvg.querySelectorAll('line').length).toBeGreaterThan(20)

		const delay = computeSpeakerDelay({
			pathA: 30,
			pathB: 20,
			lengthUnit: 'm',
			temperature: 20,
			temperatureUnit: 'C',
			haasMs: 0,
			sampleRate: 48000,
		})
		if (!delay.ok) throw new Error('delay example failed')
		const delaySvg = speakerDelaySvg(delay, 'm')
		expect(delaySvg.outerHTML).not.toMatch(/NaN/)
		expect(delaySvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatDelayMsDisplay(delay.t_set)} ms`,
		)
	})
})
