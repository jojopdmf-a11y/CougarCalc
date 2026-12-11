// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { computeBridgePlacement } from '../calcs/bridge-placement.ts'
import { computeCardioidSub } from '../calcs/cardioid-sub.ts'
import { formatDb, formatFixed, formatInches, formatLbf, formatMeters, formatMs, formatOhms } from '../calcs/format.ts'
import { computeFretPositions, formatScaleDisplay } from '../calcs/fret-position.ts'
import { computeFretboardRadius } from '../calcs/fretboard-radius.ts'
import { computeActionWorksheet, FENDER_ELECTRIC_17TH } from '../calcs/action-worksheet.ts'
import { computeGainStaging } from '../calcs/gain-staging-dbu-dbfs.ts'
import { computeMaxSpl } from '../calcs/max-spl.ts'
import { computeNeckTaper } from '../calcs/neck-taper.ts'
import { computeNoiseDose } from '../calcs/noise-dose.ts'
import { computeNutHeight } from '../calcs/nut-height.ts'
import { computeNutSpacing } from '../calcs/nut-spacing.ts'
import { computePhantomBudget } from '../calcs/phantom-budget.ts'
import { DUNCAN_TREMBUCKER_IN, computePickupPoles } from '../calcs/pickup-poles.ts'
import { computeSaddleCompensation } from '../calcs/saddle-compensation.ts'
import { computeScaleCompare } from '../calcs/scale-compare.ts'
import { VOLTAGE_70V, compute70vTap } from '../calcs/seventy-volt.ts'
import { computeShowLatency } from '../calcs/show-latency.ts'
import { computeSpeakerCableLoss } from '../calcs/speaker-cable-loss.ts'
import { computeSpeakerDelay, formatDelayMsDisplay } from '../calcs/speaker-delay.ts'
import { computeSpeakerImpedance } from '../calcs/speaker-impedance.ts'
import { computeStringSet } from '../calcs/string-set.ts'
import { computeStringTension } from '../calcs/string-tension.ts'
import { computeSubMainDelay } from '../calcs/sub-main-delay.ts'
import { computeWirelessSpacing } from '../calcs/wireless-antenna.ts'
import SeventyPage from '../pages/audio-live-sound/70v-tap/index.tsx'
import GainPage from '../pages/audio-live-sound/gain-staging-dbu-dbfs/index.tsx'
import MaxSplPage from '../pages/audio-live-sound/max-spl/index.tsx'
import NoiseDosePage from '../pages/audio-live-sound/noise-dose/index.tsx'
import PhantomPage from '../pages/audio-live-sound/phantom-power-budget/index.tsx'
import LatencyPage from '../pages/audio-live-sound/show-latency/index.tsx'
import DelayPage from '../pages/audio-live-sound/speaker-delay/index.tsx'
import CablePage from '../pages/audio-live-sound/speaker-cable-loss/index.tsx'
import CardioidPage from '../pages/audio-live-sound/cardioid-sub-array/index.tsx'
import ImpedancePage from '../pages/audio-live-sound/speaker-impedance/index.tsx'
import SubPage from '../pages/audio-live-sound/sub-main-crossover-delay/index.tsx'
import WirelessPage from '../pages/audio-live-sound/wireless-antenna-spacing/index.tsx'
import ActionPage from '../pages/guitar-building/action-worksheet/index.tsx'
import BridgePage from '../pages/guitar-building/bridge-placement/index.tsx'
import FretPage from '../pages/guitar-building/fret-position-calculator/index.tsx'
import NutHeightPage from '../pages/guitar-building/nut-height-first-fret/index.tsx'
import RadiusPage from '../pages/guitar-building/fretboard-radius-sagitta/index.tsx'
import NeckPage from '../pages/guitar-building/neck-taper-width/index.tsx'
import NutSpacingPage from '../pages/guitar-building/nut-spacing-slot-width/index.tsx'
import PickupPage from '../pages/guitar-building/pickup-pole-spacing/index.tsx'
import SaddlePage from '../pages/guitar-building/saddle-compensation/index.tsx'
import ScalePage from '../pages/guitar-building/scale-length-compare/index.tsx'
import StringSetPage from '../pages/guitar-building/string-set-tension/index.tsx'
import StringTensionPage from '../pages/guitar-building/string-tension-calculator/index.tsx'
import { actionWorksheetSvg } from './action-worksheet-visual.ts'
import { bridgePlacementSvg } from './bridge-placement-visual.ts'
import { cardioidSubSvg } from './cardioid-sub-visual.ts'
import { fretPositionSvg } from './fret-position-visual.ts'
import { fretboardRadiusSvg } from './fretboard-radius-visual.ts'
import { gainStagingSvg } from './gain-staging-visual.ts'
import { maxSplSvg } from './max-spl-visual.ts'
import { neckTaperSvg } from './neck-taper-visual.ts'
import { noiseDoseSvg } from './noise-dose-visual.ts'
import { nutHeightSvg } from './nut-height-visual.ts'
import { nutSpacingSvg } from './nut-spacing-visual.ts'
import { phantomBudgetSvg } from './phantom-budget-visual.ts'
import { pickupPolesSvg } from './pickup-poles-visual.ts'
import { saddleCompensationSvg } from './saddle-compensation-visual.ts'
import { scaleCompareSvg } from './scale-compare-visual.ts'
import { seventyVoltSvg } from './seventy-volt-visual.ts'
import { showLatencySvg } from './show-latency-visual.ts'
import { speakerCableLossSvg } from './speaker-cable-loss-visual.ts'
import { speakerDelaySvg } from './speaker-delay-visual.ts'
import { speakerImpedanceSvg } from './speaker-impedance-visual.ts'
import { stringSetSvg } from './string-set-visual.ts'
import { stringTensionSvg } from './string-tension-visual.ts'
import { subMainDelaySvg } from './sub-main-delay-visual.ts'
import { wirelessAntennaSvg } from './wireless-antenna-visual.ts'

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

function expectLabelsBelowIcons(svg: SVGSVGElement, labelSelector: string, iconSelector: string) {
	const icons = [...svg.querySelectorAll(iconSelector)]
	const labels = [...svg.querySelectorAll(labelSelector)]
	expect(icons.length).toBeGreaterThan(0)
	expect(labels.length).toBeGreaterThan(0)
	const iconBottom = Math.max(
		...icons.map((el) => Number(el.getAttribute('y')) + Number(el.getAttribute('height') ?? 0)),
	)
	expect(Number.isFinite(iconBottom)).toBe(true)
	for (const label of labels) {
		const y = Number(label.getAttribute('y'))
		expect(y).toBeGreaterThan(iconBottom)
	}
	if (labels.length > 1) {
		const xs = labels.map((el) => Number(el.getAttribute('x'))).sort((a, b) => a - b)
		for (let i = 1; i < xs.length; i++) {
			expect(xs[i] - xs[i - 1]).toBeGreaterThan(48)
		}
	}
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

	it('70 V tap draws the worked example and matches the result card', () => {
		const el = mount(<SeventyPage />)
		const result = compute70vTap({ fireAlarm: false, voltage: VOLTAGE_70V, taps: [{ watts: 10, count: 1 }] })
		if (!result.ok || result.refused) throw new Error('70v example failed')
		const formatted = formatFixed(result.totalWatts, 1)
		expectVisualMatchesCard(el, formatted, `${formatted} W`)
	})

	it('speaker impedance draws the worked example and matches the result card', () => {
		const el = mount(<ImpedancePage />)
		const result = computeSpeakerImpedance({ mode: 'parallel', impedances: [8, 8] })
		if (!result.ok) throw new Error('impedance example failed')
		const formatted = formatOhms(result.zLoad)
		expectVisualMatchesCard(el, formatted, `${formatted} Ω`)
	})

	it('wireless antenna spacing draws the worked example and matches the result card', () => {
		const el = mount(<WirelessPage />)
		const result = computeWirelessSpacing({ frequencyHz: 500e6, applyCoax: false })
		if (!result.ok) throw new Error('wireless example failed')
		const formatted = formatMeters(result.quarterWave_m)
		expectVisualMatchesCard(el, formatted, `${formatted} m`)
	})

	it('scale length compare draws the worked example and matches the result card', () => {
		const el = mount(<ScalePage />)
		const result = computeScaleCompare({ nutToTwelfth: 12.75, unit: 'in', compareId: 'metric-650' })
		if (!result.ok) throw new Error('scale example failed')
		const formatted = formatInches(result.sActual)
		expectVisualMatchesCard(el, formatted, `${formatted} ${result.unit}`)
	})

	it('nut spacing draws the worked example and matches the result card', () => {
		const el = mount(<NutSpacingPage />)
		const result = computeNutSpacing({
			eToE: 1.406,
			unit: 'in',
			gauges: [0.01, 0.013, 0.017, 0.026, 0.036, 0.046],
			gaugeUnit: 'in',
		})
		if (!result.ok) throw new Error('nut spacing example failed')
		const formatted = formatInches(result.gap)
		expectVisualMatchesCard(el, formatted, `${formatted} ${result.unit}`)
	})

	it('pickup poles draws the worked example and matches the result card', () => {
		const el = mount(<PickupPage />)
		const result = computePickupPoles({ eToE: DUNCAN_TREMBUCKER_IN, unit: 'in', position: 'bridge' })
		if (!result.ok) throw new Error('pickup example failed')
		const formatted = formatInches(result.eToE_in)
		expectVisualMatchesCard(el, formatted, `${formatted} in`)
	})

	it('gain staging draws the worked example and matches the result card', () => {
		const el = mount(<GainPage />)
		const result = computeGainStaging({ mode: 'analog-to-dbfs', dBu: 4, fsDbu: 24, applyRanePad: false })
		if (!result.ok || result.dBfs === null) throw new Error('gain example failed')
		const formatted = formatDb(result.dBfs)
		expectVisualMatchesCard(el, formatted, `${formatted} dBFS`)
	})

	it('max SPL draws the worked example and matches the result card', () => {
		const el = mount(<MaxSplPage />)
		const result = computeMaxSpl({
			sensitivityDb: 95,
			sensitivityRef: '1w1m',
			impedanceOhm: 8,
			powerW: 1,
			distance: 100,
			distanceUnit: 'm',
			radiation: 'point',
			count: 1,
			summing: 'incoherent',
			mode: 'watts-for-target',
			targetSpl: 85,
			headroomDb: 3,
			indoorNote: false,
		})
		if (!result.ok || result.wattsForTarget === null) throw new Error('max-spl example failed')
		const formatted = formatFixed(result.wattsForTarget, 1)
		expectVisualMatchesCard(el, formatted, `${formatted} W`)
	})

	it('show latency draws the worked example and matches the result card', () => {
		const el = mount(<LatencyPage />)
		const result = computeShowLatency({
			stages: [{ label: 'buffer', samples: 32, sampleRate: 48000 }],
			includeAirPath: true,
		})
		if (!result.ok) throw new Error('latency example failed')
		const formatted = formatMs(result.totalMs)
		expectVisualMatchesCard(el, formatted, `${formatted} ms`)
	})

	it('string tension draws the worked example and matches the result card', () => {
		const el = mount(<StringTensionPage />)
		const result = computeStringTension({
			scale: 25.5,
			scaleUnit: 'in',
			frequencyHz: 329.6,
			uwLbPerIn: null,
			tableId: 'PL010',
		})
		if (!result.ok) throw new Error('tension example failed')
		const formatted = formatLbf(result.tensionLbf)
		expectVisualMatchesCard(el, formatted, `${formatted} lbf`)
	})

	it('string-set tension draws the worked example and matches the result card', () => {
		const el = mount(<StringSetPage />)
		const result = computeStringSet([
			{ name: 'E4', scale: 25.5, scaleUnit: 'in', frequencyHz: 329.6, uwLbPerIn: null, tableId: 'PL010' },
			{ name: 'G3', scale: 25.5, scaleUnit: 'in', frequencyHz: 196, uwLbPerIn: null, tableId: 'NW018' },
		])
		if (!result.ok) throw new Error('string-set example failed')
		const formatted = formatLbf(result.totalLbf)
		expectVisualMatchesCard(el, formatted, `${formatted} lbf`)
	})

	it('saddle compensation draws the worked example and matches the result card', () => {
		const el = mount(<SaddlePage />)
		const result = computeSaddleCompensation({ scale: 25.5, centsError: 5, unit: 'in' })
		if (!result.ok) throw new Error('saddle example failed')
		const formatted = formatInches(result.displacement)
		expectVisualMatchesCard(el, formatted, `${formatted} in`)
	})

	it('noise dose draws the worked example and matches the result card', () => {
		const el = mount(<NoiseDosePage />)
		const result = computeNoiseDose({ bands: [{ levelDba: 85, hours: 8 }] })
		if (!result.ok) throw new Error('noise example failed')
		const formatted = formatFixed(result.niosh.dosePct, 1)
		expectVisualMatchesCard(el, formatted, `${formatted} % NIOSH`)
	})

	it('phantom power budget draws the worked example and matches the result card', () => {
		const el = mount(<PhantomPage />)
		const result = computePhantomBudget({
			rows: [
				{ label: 'condenser', mA: 4, count: 3 },
				{ label: 'DI', mA: 7, count: 2 },
			],
			budgetMa: null,
		})
		if (!result.ok) throw new Error('phantom example failed')
		const formatted = formatFixed(result.totalMa, 1)
		expectVisualMatchesCard(el, formatted, `${formatted} mA`)
	})

	it('action worksheet draws the worked example and matches the result card', () => {
		const el = mount(<ActionPage />)
		const guide = FENDER_ELECTRIC_17TH[0]
		const result = computeActionWorksheet({
			fretNumber: guide.fret,
			bass: guide.bassIn,
			treble: guide.trebleIn,
			unit: 'in',
		})
		if (!result.ok) throw new Error('action example failed')
		const formatted = `${formatInches(result.bass)} / ${formatInches(result.treble)}`
		expectVisualMatchesCard(el, formatted, `${formatted} ${result.unit}`)
	})

	it('nut height draws the worked example and matches the result card', () => {
		const el = mount(<NutHeightPage />)
		const result = computeNutHeight({ method: 'open-1st', firstFretAction: 0.018, unit: 'in' })
		if (!result.ok) throw new Error('nut-height example failed')
		const formatted = formatInches(result.firstFretAction)
		expectVisualMatchesCard(el, formatted, `${formatted} ${result.unit}`)
	})

	it('Start blank shows a placeholder and does not crash either visual', () => {
		for (const Page of [
			FretPage,
			DelayPage,
			SubPage,
			CardioidPage,
			CablePage,
			BridgePage,
			RadiusPage,
			NeckPage,
			SeventyPage,
			ImpedancePage,
			WirelessPage,
			ScalePage,
			NutSpacingPage,
			PickupPage,
			GainPage,
			MaxSplPage,
			LatencyPage,
			StringTensionPage,
			StringSetPage,
			SaddlePage,
			NoiseDosePage,
			PhantomPage,
			ActionPage,
			NutHeightPage,
		]) {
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

		const seventy = compute70vTap({ fireAlarm: false, voltage: VOLTAGE_70V, taps: [{ watts: 10, count: 1 }] })
		if (!seventy.ok || seventy.refused) throw new Error('70v example failed')
		const seventySvg = seventyVoltSvg(seventy)
		expect(seventySvg.outerHTML).not.toMatch(/NaN/)
		expect(seventySvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatFixed(seventy.totalWatts, 1)} W`,
		)

		const impedance = computeSpeakerImpedance({ mode: 'parallel', impedances: [8, 8] })
		if (!impedance.ok) throw new Error('impedance example failed')
		const impedanceSvg = speakerImpedanceSvg(impedance, { impedances: [8, 8] })
		expect(impedanceSvg.outerHTML).not.toMatch(/NaN/)
		expect(impedanceSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatOhms(impedance.zLoad)} Ω`)
		expectLabelsBelowIcons(impedanceSvg, '[data-visual-load]', '[data-visual-cabinet]')

		const wireless = computeWirelessSpacing({ frequencyHz: 500e6, applyCoax: false })
		if (!wireless.ok) throw new Error('wireless example failed')
		const wirelessSvg = wirelessAntennaSvg(wireless)
		expect(wirelessSvg.outerHTML).not.toMatch(/NaN/)
		expect(wirelessSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatMeters(wireless.quarterWave_m)} m`,
		)

		const scale = computeScaleCompare({ nutToTwelfth: 12.75, unit: 'in', compareId: 'metric-650' })
		if (!scale.ok) throw new Error('scale example failed')
		const scaleSvg = scaleCompareSvg(scale)
		expect(scaleSvg.outerHTML).not.toMatch(/NaN/)
		expect(scaleSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatInches(scale.sActual)} in`)

		const nut = computeNutSpacing({
			eToE: 1.406,
			unit: 'in',
			gauges: [0.01, 0.013, 0.017, 0.026, 0.036, 0.046],
			gaugeUnit: 'in',
		})
		if (!nut.ok) throw new Error('nut spacing example failed')
		const nutSvg = nutSpacingSvg(nut)
		expect(nutSvg.outerHTML).not.toMatch(/NaN/)
		expect(nutSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatInches(nut.gap)} in`)

		const pickup = computePickupPoles({ eToE: DUNCAN_TREMBUCKER_IN, unit: 'in', position: 'bridge' })
		if (!pickup.ok) throw new Error('pickup example failed')
		const pickupSvg = pickupPolesSvg(pickup)
		expect(pickupSvg.outerHTML).not.toMatch(/NaN/)
		expect(pickupSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatInches(pickup.eToE_in)} in`)

		const gain = computeGainStaging({ mode: 'analog-to-dbfs', dBu: 4, fsDbu: 24, applyRanePad: false })
		if (!gain.ok || gain.dBfs === null) throw new Error('gain example failed')
		const gainSvg = gainStagingSvg(gain, { mode: 'analog-to-dbfs' })
		expect(gainSvg.outerHTML).not.toMatch(/NaN/)
		expect(gainSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatDb(gain.dBfs)} dBFS`)

		const maxSpl = computeMaxSpl({
			sensitivityDb: 95,
			sensitivityRef: '1w1m',
			impedanceOhm: 8,
			powerW: 1,
			distance: 100,
			distanceUnit: 'm',
			radiation: 'point',
			count: 1,
			summing: 'incoherent',
			mode: 'watts-for-target',
			targetSpl: 85,
			headroomDb: 3,
			indoorNote: false,
		})
		if (!maxSpl.ok || maxSpl.wattsForTarget === null) throw new Error('max-spl example failed')
		const maxSplDrawn = maxSplSvg(maxSpl)
		expect(maxSplDrawn.outerHTML).not.toMatch(/NaN/)
		expect(maxSplDrawn.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatFixed(maxSpl.wattsForTarget, 1)} W`,
		)

		const latency = computeShowLatency({
			stages: [{ label: 'buffer', samples: 32, sampleRate: 48000 }],
			includeAirPath: true,
		})
		if (!latency.ok) throw new Error('latency example failed')
		const latencySvg = showLatencySvg(latency, { labels: ['buffer'] })
		expect(latencySvg.outerHTML).not.toMatch(/NaN/)
		expect(latencySvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatMs(latency.totalMs)} ms`)

		const tension = computeStringTension({
			scale: 25.5,
			scaleUnit: 'in',
			frequencyHz: 329.6,
			uwLbPerIn: null,
			tableId: 'PL010',
		})
		if (!tension.ok) throw new Error('tension example failed')
		const tensionSvg = stringTensionSvg(tension)
		expect(tensionSvg.outerHTML).not.toMatch(/NaN/)
		expect(tensionSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatLbf(tension.tensionLbf)} lbf`)

		const set = computeStringSet([
			{ name: 'E4', scale: 25.5, scaleUnit: 'in', frequencyHz: 329.6, uwLbPerIn: null, tableId: 'PL010' },
			{ name: 'G3', scale: 25.5, scaleUnit: 'in', frequencyHz: 196, uwLbPerIn: null, tableId: 'NW018' },
		])
		if (!set.ok) throw new Error('string-set example failed')
		const setSvg = stringSetSvg(set)
		expect(setSvg.outerHTML).not.toMatch(/NaN/)
		expect(setSvg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatLbf(set.totalLbf)} lbf`)

		const saddle = computeSaddleCompensation({ scale: 25.5, centsError: 5, unit: 'in' })
		if (!saddle.ok) throw new Error('saddle example failed')
		const saddleSvg = saddleCompensationSvg(saddle)
		expect(saddleSvg.outerHTML).not.toMatch(/NaN/)
		expect(saddleSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatInches(saddle.displacement)} in`,
		)

		const noise = computeNoiseDose({ bands: [{ levelDba: 85, hours: 8 }] })
		if (!noise.ok) throw new Error('noise example failed')
		const noiseSvg = noiseDoseSvg(noise)
		expect(noiseSvg.outerHTML).not.toMatch(/NaN/)
		expect(noiseSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatFixed(noise.niosh.dosePct, 1)} % NIOSH`,
		)

		const phantom = computePhantomBudget({
			rows: [
				{ label: 'condenser', mA: 4, count: 3 },
				{ label: 'DI', mA: 7, count: 2 },
			],
			budgetMa: null,
		})
		if (!phantom.ok) throw new Error('phantom example failed')
		const phantomSvg = phantomBudgetSvg(phantom, {
			rows: [
				{ label: 'condenser', mA: 4, count: 3 },
				{ label: 'DI', mA: 7, count: 2 },
			],
		})
		expect(phantomSvg.outerHTML).not.toMatch(/NaN/)
		expect(phantomSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatFixed(phantom.totalMa, 1)} mA`,
		)

		const actionGuide = FENDER_ELECTRIC_17TH[0]
		const action = computeActionWorksheet({
			fretNumber: actionGuide.fret,
			bass: actionGuide.bassIn,
			treble: actionGuide.trebleIn,
			unit: 'in',
		})
		if (!action.ok) throw new Error('action example failed')
		const actionSvg = actionWorksheetSvg(action)
		expect(actionSvg.outerHTML).not.toMatch(/NaN/)
		expect(actionSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatInches(action.bass)} / ${formatInches(action.treble)} ${action.unit}`,
		)

		const nutH = computeNutHeight({ method: 'open-1st', firstFretAction: 0.018, unit: 'in' })
		if (!nutH.ok) throw new Error('nut-height example failed')
		const nutHSvg = nutHeightSvg(nutH)
		expect(nutHSvg.outerHTML).not.toMatch(/NaN/)
		expect(nutHSvg.querySelector('[data-visual-primary]')?.textContent).toBe(
			`${formatInches(nutH.firstFretAction)} ${nutH.unit}`,
		)

		const nutCrown = computeNutHeight({
			method: 'open-1st',
			firstFretAction: 0.018,
			unit: 'in',
			fretCrownIn: 0.04,
		})
		if (!nutCrown.ok || nutCrown.nutSlotVsFret === null) throw new Error('nut-height crown failed')
		const nutCrownSvg = nutHeightSvg(nutCrown)
		expect(nutCrownSvg.outerHTML).not.toMatch(/NaN/)
		expect(nutCrownSvg.querySelector('[data-visual-slot]')?.textContent).toBe(
			`Measured height + crown = ${formatInches(nutCrown.nutSlotVsFret)} in`,
		)
	})

	it('speaker impedance load labels sit below the cabinets in every mode', () => {
		const cases: Array<{ mode: 'parallel' | 'series' | 'bridged'; impedances: number[] }> = [
			{ mode: 'parallel', impedances: [8, 8] },
			{ mode: 'series', impedances: [8, 8] },
			{ mode: 'bridged', impedances: [8] },
			{ mode: 'parallel', impedances: [8, 8, 8, 4, 16, 8] },
			{ mode: 'series', impedances: [8, 8, 8, 4, 16, 8] },
		]
		for (const input of cases) {
			const result = computeSpeakerImpedance(input)
			if (!result.ok) throw new Error(`${input.mode} example failed`)
			const svg = speakerImpedanceSvg(result, { impedances: input.impedances })
			expect(svg.outerHTML).not.toMatch(/NaN/)
			expectLabelsBelowIcons(svg, '[data-visual-load]', '[data-visual-cabinet]')
			const loads = [...svg.querySelectorAll('[data-visual-load]')]
			expect(loads.map((el) => el.textContent)).toEqual(input.impedances.map((z) => `${formatOhms(z)} Ω`))
			expect(svg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatOhms(result.zLoad)} Ω`)
		}
	})

	it('70 V tap wattage sits below the speaker icons', () => {
		const result = compute70vTap({
			fireAlarm: false,
			voltage: VOLTAGE_70V,
			taps: [
				{ watts: 10, count: 1 },
				{ watts: 5, count: 3 },
			],
		})
		if (!result.ok || result.refused) throw new Error('70v multi-tap failed')
		const svg = seventyVoltSvg(result)
		expectLabelsBelowIcons(svg, '[data-visual-tap]', '[data-visual-speaker]')
	})

	it('gain staging dBu / dBFS / headroom sit to the right of the meter', () => {
		const result = computeGainStaging({ mode: 'analog-to-dbfs', dBu: 4, fsDbu: 24, applyRanePad: false })
		if (!result.ok) throw new Error('gain example failed')
		const svg = gainStagingSvg(result, { mode: 'analog-to-dbfs' })
		const meter = svg.querySelector('[data-visual-meter]')
		expect(meter).toBeTruthy()
		const meterRight = Number(meter?.getAttribute('x')) + Number(meter?.getAttribute('width'))
		for (const sel of ['[data-visual-fs]', '[data-visual-dbu]', '[data-visual-dbfs]', '[data-visual-headroom]']) {
			const label = svg.querySelector(sel)
			expect(label).toBeTruthy()
			expect(Number(label?.getAttribute('x'))).toBeGreaterThan(meterRight)
		}
		expect(svg.querySelector('[data-visual-dbu]')?.textContent).toBe(`${formatDb(result.dBu ?? Number.NaN)} dBu`)
		expect(svg.querySelector('[data-visual-dbfs]')?.textContent).toBe(`${formatDb(result.dBfs ?? Number.NaN)} dBFS`)
		expect(svg.querySelector('[data-visual-headroom]')?.textContent).toBe(
			`Headroom ${formatDb(result.headroomDb ?? Number.NaN)} dB`,
		)
	})

	it('gain staging ladder labels stay off the ticks and have room between them', () => {
		const result = computeGainStaging({ mode: 'analog-to-dbfs', dBu: 4, fsDbu: 24, applyRanePad: false })
		if (!result.ok) throw new Error('gain example failed')
		const svg = gainStagingSvg(result, { mode: 'analog-to-dbfs' })
		const fsTickY = Number(svg.querySelector('[data-visual-fs-tick]')?.getAttribute('y1'))
		const analogTickY = Number(svg.querySelector('[data-visual-analog-tick]')?.getAttribute('y1'))
		const fsY = Number(svg.querySelector('[data-visual-fs]')?.getAttribute('y'))
		const dbuY = Number(svg.querySelector('[data-visual-dbu]')?.getAttribute('y'))
		const dbfsY = Number(svg.querySelector('[data-visual-dbfs]')?.getAttribute('y'))
		const headY = Number(svg.querySelector('[data-visual-headroom]')?.getAttribute('y'))
		expect(Math.abs(fsY - fsTickY)).toBeGreaterThanOrEqual(12)
		expect(Math.abs(dbuY - analogTickY)).toBeGreaterThanOrEqual(12)
		const stacked = [fsY, dbuY, dbfsY, headY].sort((a, b) => a - b)
		for (let i = 1; i < stacked.length; i++) {
			expect(stacked[i] - stacked[i - 1]).toBeGreaterThanOrEqual(20)
		}
	})

	it('show latency stage times sit below the timeline segments', () => {
		const result = computeShowLatency({
			stages: [
				{ label: 'buffer', samples: 32, sampleRate: 48000 },
				{ label: 'dsp', ms: 1.2 },
				{ label: 'radio', ms: 3 },
			],
			includeAirPath: false,
		})
		if (!result.ok) throw new Error('latency multi-stage failed')
		const svg = showLatencySvg(result, { labels: ['buffer', 'dsp', 'radio'] })
		expectLabelsBelowIcons(svg, '[data-visual-stage]', '[data-visual-stage-bar]')
		expect([...svg.querySelectorAll('[data-visual-stage]')].map((el) => el.textContent)).toEqual(
			result.stageMs.map((ms) => `${formatMs(ms)} ms`),
		)
	})

	it('string-set tension values sit below the bars', () => {
		const result = computeStringSet([
			{ name: 'E4', scale: 25.5, scaleUnit: 'in', frequencyHz: 329.6, uwLbPerIn: null, tableId: 'PL010' },
			{ name: 'G3', scale: 25.5, scaleUnit: 'in', frequencyHz: 196, uwLbPerIn: null, tableId: 'NW018' },
			{ name: 'D3', scale: 25.5, scaleUnit: 'in', frequencyHz: 146.8, uwLbPerIn: null, tableId: 'NW026' },
		])
		if (!result.ok) throw new Error('string-set bars failed')
		const svg = stringSetSvg(result)
		expectLabelsBelowIcons(svg, '[data-visual-string]', '[data-visual-bar]')
		expect([...svg.querySelectorAll('[data-visual-string]')].map((el) => el.textContent)).toEqual(
			result.strings.map((s) => `${formatLbf(s.tensionLbf)} lbf`),
		)
	})

	it('saddle offset sits below the saddle block', () => {
		const result = computeSaddleCompensation({ scale: 25.5, centsError: 5, unit: 'in' })
		if (!result.ok) throw new Error('saddle example failed')
		const svg = saddleCompensationSvg(result)
		expectLabelsBelowIcons(svg, '[data-visual-offset]', '[data-visual-saddle]')
	})

	it('noise dose percentages sit below the gauges and 100% sits to the right', () => {
		const result = computeNoiseDose({ bands: [{ levelDba: 85, hours: 8 }] })
		if (!result.ok) throw new Error('noise example failed')
		const svg = noiseDoseSvg(result)
		expectLabelsBelowIcons(svg, '[data-visual-niosh]', '[data-visual-niosh-bar]')
		expectLabelsBelowIcons(svg, '[data-visual-osha]', '[data-visual-osha-bar]')
		const nioshBar = svg.querySelector('[data-visual-niosh-bar]')
		const oshaBar = svg.querySelector('[data-visual-osha-bar]')
		const nioshLimit = svg.querySelector('[data-visual-niosh-limit]')
		const oshaLimit = svg.querySelector('[data-visual-osha-limit]')
		const nioshCaption = svg.querySelector('[data-visual-niosh-caption]')
		const oshaCaption = svg.querySelector('[data-visual-osha-caption]')
		expect(nioshBar).toBeTruthy()
		expect(oshaBar).toBeTruthy()
		const nioshRight = Number(nioshBar?.getAttribute('x')) + Number(nioshBar?.getAttribute('width'))
		const oshaRight = Number(oshaBar?.getAttribute('x')) + Number(oshaBar?.getAttribute('width'))
		expect(Number(nioshLimit?.getAttribute('x'))).toBeGreaterThan(nioshRight)
		expect(Number(oshaLimit?.getAttribute('x'))).toBeGreaterThan(oshaRight)
		expect(Number(nioshCaption?.getAttribute('y'))).toBeLessThan(Number(nioshBar?.getAttribute('y')) - 12)
		expect(Number(oshaCaption?.getAttribute('y'))).toBeLessThan(Number(oshaBar?.getAttribute('y')) - 12)
		const nioshY = Number(svg.querySelector('[data-visual-niosh]')?.getAttribute('y'))
		const oshaY = Number(svg.querySelector('[data-visual-osha]')?.getAttribute('y'))
		expect(oshaY - nioshY).toBeGreaterThanOrEqual(20)
		expect(svg.querySelector('[data-visual-niosh]')?.textContent).toBe(`${formatFixed(result.niosh.dosePct, 1)}%`)
		expect(svg.querySelector('[data-visual-osha]')?.textContent).toBe(`${formatFixed(result.osha.dosePct, 1)}%`)
	})

	it('phantom device milliamps sit below the bars', () => {
		const rows = [
			{ label: 'condenser', mA: 4, count: 3 },
			{ label: 'DI', mA: 7, count: 2 },
			{ label: 'lav', mA: 2, count: 4 },
		]
		const result = computePhantomBudget({ rows, budgetMa: 50 })
		if (!result.ok) throw new Error('phantom bars failed')
		const svg = phantomBudgetSvg(result, { rows })
		expectLabelsBelowIcons(svg, '[data-visual-device]', '[data-visual-bar]')
		expect([...svg.querySelectorAll('[data-visual-device]')].map((el) => el.textContent)).toEqual(
			rows.map((row) => `${formatFixed(row.mA * row.count, 1)} mA`),
		)
		const bar = svg.querySelector('[data-visual-bar]')
		const remaining = svg.querySelector('[data-visual-remaining]')
		expect(svg.querySelector('[data-visual-budget-tick]')).toBeTruthy()
		expect(Number(remaining?.getAttribute('y'))).toBeGreaterThan(
			Number(bar?.getAttribute('y')) + Number(bar?.getAttribute('height')) + 12,
		)
		expect(remaining?.textContent).toBe(
			`Budget ${formatFixed(result.budgetMa ?? 0, 1)} mA, remaining ${formatFixed(result.remainingMa ?? 0, 1)} mA.`,
		)
	})

	it('phantom empty budget does not invent a 500 mA limit', () => {
		const rows = [
			{ label: 'condenser', mA: 4, count: 3 },
			{ label: 'DI', mA: 7, count: 2 },
		]
		const result = computePhantomBudget({ rows, budgetMa: null })
		if (!result.ok) throw new Error('phantom empty budget failed')
		const svg = phantomBudgetSvg(result, { rows })
		expect(svg.querySelector('[data-visual-budget-tick]')).toBeNull()
		expect(svg.querySelector('[data-visual-remaining]')?.textContent).toBe(
			'Supply budget left empty (not assumed 500 mA).',
		)
		expect(svg.querySelector('[data-visual-primary]')?.textContent).toBe(`${formatFixed(result.totalMa, 1)} mA`)
	})

	it('action bass and treble sit below the board with room between them', () => {
		const guide = FENDER_ELECTRIC_17TH[0]
		const result = computeActionWorksheet({
			fretNumber: guide.fret,
			bass: guide.bassIn,
			treble: guide.trebleIn,
			unit: 'in',
		})
		if (!result.ok) throw new Error('action example failed')
		const svg = actionWorksheetSvg(result)
		expectLabelsBelowIcons(svg, '[data-visual-bass]', '[data-visual-board]')
		expectLabelsBelowIcons(svg, '[data-visual-treble]', '[data-visual-board]')
		const bassY = Number(svg.querySelector('[data-visual-bass]')?.getAttribute('y'))
		const trebleY = Number(svg.querySelector('[data-visual-treble]')?.getAttribute('y'))
		expect(trebleY - bassY).toBeGreaterThanOrEqual(20)
		const named = svg.querySelector('[data-visual-named-fret]')
		const fretCaption = svg.querySelector('[data-visual-fret]')
		expect(Number(fretCaption?.getAttribute('y'))).toBeLessThan(Number(named?.getAttribute('y')) - 12)
		expect(svg.querySelector('[data-visual-bass]')?.textContent).toBe(
			`Bass ${formatInches(result.bass)} ${result.unit}`,
		)
		expect(svg.querySelector('[data-visual-treble]')?.textContent).toBe(
			`Treble ${formatInches(result.treble)} ${result.unit}`,
		)
	})

	it('action fret crowns sit on the fingerboard with strings above the measured crown', () => {
		const guide = FENDER_ELECTRIC_17TH[0]
		const result = computeActionWorksheet({
			fretNumber: guide.fret,
			bass: guide.bassIn,
			treble: guide.trebleIn,
			unit: 'in',
		})
		if (!result.ok) throw new Error('action example failed')
		const svg = actionWorksheetSvg(result)
		const boardY = Number(svg.querySelector('[data-visual-board]')?.getAttribute('y'))
		const crowns = [...svg.querySelectorAll('[data-visual-fret-crown]')]
		expect(crowns.length).toBeGreaterThan(3)
		for (const crown of crowns) {
			expect(Number(crown.getAttribute('data-crown-base'))).toBe(boardY)
			expect(Number(crown.getAttribute('data-crown-top'))).toBeLessThan(boardY)
		}
		const named = svg.querySelector('[data-visual-named-fret]')
		expect(named?.getAttribute('fill')).toBe('var(--on)')
		const namedTop = Number(named?.getAttribute('data-crown-top'))
		const bassStringY = Number(svg.querySelector('[data-visual-bass-string]')?.getAttribute('y1'))
		const trebleStringY = Number(svg.querySelector('[data-visual-treble-string]')?.getAttribute('y1'))
		expect(bassStringY).toBeLessThan(namedTop - 12)
		expect(trebleStringY).toBeLessThan(namedTop - 8)
		expect(bassStringY).toBeLessThan(trebleStringY)
		expect(namedTop - bassStringY).toBeGreaterThan(namedTop - trebleStringY)
	})

	it('nut clearance sits to the right of the first-fret gap', () => {
		const result = computeNutHeight({ method: 'open-1st', firstFretAction: 0.018, unit: 'in' })
		if (!result.ok) throw new Error('nut-height example failed')
		const svg = nutHeightSvg(result)
		const board = svg.querySelector('[data-visual-board]')
		const fret = svg.querySelector('[data-visual-fret]')
		const nut = svg.querySelector('[data-visual-nut]')
		const tick = svg.querySelector('[data-visual-clearance-tick]')
		const clearance = svg.querySelector('[data-visual-clearance]')
		const nutLabel = svg.querySelector('[data-visual-nut-label]')
		const stringY = Number(svg.querySelector('[data-visual-string]')?.getAttribute('y1'))
		const crownTop = Number(fret?.getAttribute('data-crown-top'))
		const boardY = Number(board?.getAttribute('y'))
		expect(Number(fret?.getAttribute('data-crown-base'))).toBe(boardY)
		expect(Number(fret?.getAttribute('height'))).toBeGreaterThanOrEqual(28)
		expect(stringY).toBeLessThan(crownTop - 20)
		expect(Number(tick?.getAttribute('x1'))).toBeGreaterThan(Number(fret?.getAttribute('data-fret-right')))
		expect(Number(clearance?.getAttribute('x'))).toBeGreaterThan(Number(tick?.getAttribute('x1')) + 12)
		expect(Number(clearance?.getAttribute('y'))).toBeGreaterThan(stringY)
		expect(Number(clearance?.getAttribute('y'))).toBeLessThan(crownTop + 12)
		expect(Number(nutLabel?.getAttribute('x'))).toBeLessThan(Number(nut?.getAttribute('data-nut-left')) - 12)
		expectLabelsBelowIcons(svg, '[data-visual-fret-label]', '[data-visual-board]')
		expect(clearance?.textContent).toBe(`${formatInches(result.firstFretAction)} ${result.unit}`)
	})

	it('saddle Scale caption sits clear of the dashed scale line', () => {
		const sharp = computeSaddleCompensation({ scale: 25.5, centsError: 5, unit: 'in' })
		const flat = computeSaddleCompensation({ scale: 25.5, centsError: -5, unit: 'in' })
		if (!sharp.ok || !flat.ok) throw new Error('saddle example failed')
		for (const result of [sharp, flat]) {
			const svg = saddleCompensationSvg(result)
			const line = svg.querySelector('[data-visual-scale-line]')
			const caption = svg.querySelector('[data-visual-scale-caption]')
			expect(line).toBeTruthy()
			expect(caption).toBeTruthy()
			const lineX = Number(line?.getAttribute('x1'))
			const lineY2 = Number(line?.getAttribute('y2'))
			const capX = Number(caption?.getAttribute('x'))
			const capY = Number(caption?.getAttribute('y'))
			expect(capY).toBeGreaterThan(lineY2 + 12)
			expect(lineX - capX).toBeGreaterThanOrEqual(12)
			expect(caption?.getAttribute('text-anchor')).toBe('end')
		}
	})
})
