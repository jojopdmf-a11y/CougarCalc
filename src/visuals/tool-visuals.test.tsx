// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { computeBridgePlacement } from '../calcs/bridge-placement.ts'
import { computeCardioidSub } from '../calcs/cardioid-sub.ts'
import { formatDb, formatInches, formatMs } from '../calcs/format.ts'
import { computeFretPositions, formatScaleDisplay } from '../calcs/fret-position.ts'
import { computeFretboardRadius } from '../calcs/fretboard-radius.ts'
import { computeNeckTaper } from '../calcs/neck-taper.ts'
import { computeSpeakerCableLoss } from '../calcs/speaker-cable-loss.ts'
import { computeSpeakerDelay, formatDelayMsDisplay } from '../calcs/speaker-delay.ts'
import { computeSubMainDelay } from '../calcs/sub-main-delay.ts'
import DelayPage from '../pages/audio-live-sound/speaker-delay/index.tsx'
import CablePage from '../pages/audio-live-sound/speaker-cable-loss/index.tsx'
import CardioidPage from '../pages/audio-live-sound/cardioid-sub-array/index.tsx'
import SubPage from '../pages/audio-live-sound/sub-main-crossover-delay/index.tsx'
import BridgePage from '../pages/guitar-building/bridge-placement/index.tsx'
import FretPage from '../pages/guitar-building/fret-position-calculator/index.tsx'
import RadiusPage from '../pages/guitar-building/fretboard-radius-sagitta/index.tsx'
import NeckPage from '../pages/guitar-building/neck-taper-width/index.tsx'
import { bridgePlacementSvg } from './bridge-placement-visual.ts'
import { cardioidSubSvg } from './cardioid-sub-visual.ts'
import { fretPositionSvg } from './fret-position-visual.ts'
import { fretboardRadiusSvg } from './fretboard-radius-visual.ts'
import { neckTaperSvg } from './neck-taper-visual.ts'
import { speakerCableLossSvg } from './speaker-cable-loss-visual.ts'
import { speakerDelaySvg } from './speaker-delay-visual.ts'
import { subMainDelaySvg } from './sub-main-delay-visual.ts'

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

function expectVisualMatchesCard(el: HTMLDivElement, formatted: string, primary: string, cardSelector = '[data-result-value]') {
	const card = el.querySelector(cardSelector)?.textContent ?? ''
	const visual = el.querySelector('[data-tool-visual]')
	expect(visual?.querySelector('svg[role="img"]')).toBeTruthy()
	expect(card).toContain(formatted)
	expect(visual?.querySelector('[data-visual-primary]')?.textContent ?? '').toBe(primary)
	expect(visual?.textContent).toContain(formatted)
	expect(visual?.querySelector('svg')?.getAttribute('aria-label') ?? '').toContain(formatted)
	expect(el.textContent).not.toMatch(/NaN/)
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

	it('sub / main delay draws the worked example and matches the result card', () => {
		const el = mount(<SubPage />)
		const result = computeSubMainDelay({
			pathSub: 12,
			pathMain: 10,
			lengthUnit: 'm',
			temperature: 20,
			temperatureUnit: 'C',
			filterDelayMs: null,
			crossoverHz: 80,
		})
		if (!result.ok) throw new Error('sub-main example failed')
		const formatted = formatMs(result.t_set)
		expectVisualMatchesCard(el, formatted, `${formatted} ms`)
	})

	it('cardioid sub array draws the worked example and matches the result card', () => {
		const el = mount(<CardioidPage />)
		const result = computeCardioidSub({ frequencyHz: 80, temperature: 20, temperatureUnit: 'C' })
		if (!result.ok) throw new Error('cardioid example failed')
		const formatted = formatMs(result.rearDelayMs)
		expectVisualMatchesCard(el, formatted, `${formatted} ms`)
	})

	it('speaker cable loss draws the worked example and matches the result card', () => {
		const el = mount(<CablePage />)
		const result = computeSpeakerCableLoss({
			length: 50,
			lengthUnit: 'ft',
			dcr: null,
			dcrUnit: 'ohm-per-kft',
			awgPreset: '12',
			loadZ: 8,
			reOhm: null,
			zAmpOhm: null,
		})
		if (!result.ok) throw new Error('cable example failed')
		const formatted = formatDb(result.attenDb)
		expectVisualMatchesCard(el, formatted, `${formatted} dB`)
	})

	it('bridge placement draws the worked example and matches the result card', () => {
		const el = mount(<BridgePage />)
		const result = computeBridgePlacement({ scale: 25.5, compensation: 0.125, unit: 'in' })
		if (!result.ok) throw new Error('bridge example failed')
		const formatted = formatInches(result.speakingLength)
		expectVisualMatchesCard(el, formatted, `${formatted} ${result.unit}`)
	})

	it('fretboard radius draws the worked example and matches the result card', () => {
		const el = mount(<RadiusPage />)
		const result = computeFretboardRadius({ mode: 'sagitta', radius: 7.25, width: 2.2, unit: 'in' })
		if (!result.ok) throw new Error('radius example failed')
		const formatted = formatInches(result.sagitta ?? Number.NaN)
		expectVisualMatchesCard(el, formatted, `${formatted} ${result.unit}`)
	})

	it('neck taper draws the worked example and matches the result card', () => {
		const el = mount(<NeckPage />)
		const result = computeNeckTaper({ x1: 0, w1: 1.65, x2: 12.75, w2: 2.062, x: 6.375, unit: 'in' })
		if (!result.ok) throw new Error('neck example failed')
		const formatted = formatInches(result.width)
		expectVisualMatchesCard(el, formatted, `${formatted} ${result.unit}`)
	})

	it('Start blank shows a placeholder and does not crash either visual', () => {
		for (const Page of [FretPage, DelayPage, SubPage, CardioidPage, CablePage, BridgePage, RadiusPage, NeckPage]) {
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

		const sub = computeSubMainDelay({
			pathSub: 12,
			pathMain: 10,
			lengthUnit: 'm',
			temperature: 20,
			temperatureUnit: 'C',
			filterDelayMs: null,
			crossoverHz: 80,
		})
		if (!sub.ok) throw new Error('sub-main example failed')
		const subSvg = subMainDelaySvg(sub)
		expect(subSvg.outerHTML).not.toMatch(/NaN/)
		expect(subSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatMs(sub.t_set)} ms`)

		const cardioid = computeCardioidSub({ frequencyHz: 80, temperature: 20, temperatureUnit: 'C' })
		if (!cardioid.ok) throw new Error('cardioid example failed')
		const cardioidSvg = cardioidSubSvg(cardioid)
		expect(cardioidSvg.outerHTML).not.toMatch(/NaN/)
		expect(cardioidSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatMs(cardioid.rearDelayMs)} ms`,
		)

		const cable = computeSpeakerCableLoss({
			length: 50,
			lengthUnit: 'ft',
			dcr: null,
			dcrUnit: 'ohm-per-kft',
			awgPreset: '12',
			loadZ: 8,
			reOhm: null,
			zAmpOhm: null,
		})
		if (!cable.ok) throw new Error('cable example failed')
		const cableSvg = speakerCableLossSvg(cable)
		expect(cableSvg.outerHTML).not.toMatch(/NaN/)
		expect(cableSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatDb(cable.attenDb)} dB`)

		const bridge = computeBridgePlacement({ scale: 25.5, compensation: 0.125, unit: 'in' })
		if (!bridge.ok) throw new Error('bridge example failed')
		const bridgeSvg = bridgePlacementSvg(bridge)
		expect(bridgeSvg.outerHTML).not.toMatch(/NaN/)
		expect(bridgeSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatInches(bridge.speakingLength)} in`,
		)

		const radius = computeFretboardRadius({ mode: 'sagitta', radius: 7.25, width: 2.2, unit: 'in' })
		if (!radius.ok) throw new Error('radius example failed')
		const radiusSvg = fretboardRadiusSvg(radius, { width: 2.2 })
		expect(radiusSvg.outerHTML).not.toMatch(/NaN/)
		expect(radiusSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatInches(radius.sagitta ?? Number.NaN)} in`,
		)

		const neck = computeNeckTaper({ x1: 0, w1: 1.65, x2: 12.75, w2: 2.062, x: 6.375, unit: 'in' })
		if (!neck.ok) throw new Error('neck example failed')
		const neckSvg = neckTaperSvg(neck, { x1: 0, w1: 1.65, x2: 12.75, w2: 2.062, x: 6.375 })
		expect(neckSvg.outerHTML).not.toMatch(/NaN/)
		expect(neckSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatInches(neck.width)} in`)
	})
})
