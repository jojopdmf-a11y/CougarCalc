// @vitest-environment jsdom
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { FENDER_ELECTRIC_17TH, computeActionWorksheet } from '../calcs/action-worksheet.ts'
import { computeBridgePlacement } from '../calcs/bridge-placement.ts'
import { computeCardioidSub } from '../calcs/cardioid-sub.ts'
import { formatDb, formatFixed, formatInches, formatLbf, formatMs, formatOhms } from '../calcs/format.ts'
import { computeFretPositions, formatScaleDisplay } from '../calcs/fret-position.ts'
import { computeFretboardRadius } from '../calcs/fretboard-radius.ts'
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
import audio70v from '../pages/audio-live-sound/70v-tap/index.tsx'
import audioCardioid from '../pages/audio-live-sound/cardioid-sub-array/index.tsx'
import audioGain from '../pages/audio-live-sound/gain-staging-dbu-dbfs/index.tsx'
import audioMaxSpl from '../pages/audio-live-sound/max-spl/index.tsx'
import audioNoise from '../pages/audio-live-sound/noise-dose/index.tsx'
import audioPhantom from '../pages/audio-live-sound/phantom-power-budget/index.tsx'
import audioLatency from '../pages/audio-live-sound/show-latency/index.tsx'
import audioCable from '../pages/audio-live-sound/speaker-cable-loss/index.tsx'
import audioDelay from '../pages/audio-live-sound/speaker-delay/index.tsx'
import audioImpedance from '../pages/audio-live-sound/speaker-impedance/index.tsx'
import audioSub from '../pages/audio-live-sound/sub-main-crossover-delay/index.tsx'
import audioWireless from '../pages/audio-live-sound/wireless-antenna-spacing/index.tsx'
import guitarAction from '../pages/guitar-building/action-worksheet/index.tsx'
import guitarBridge from '../pages/guitar-building/bridge-placement/index.tsx'
import guitarFret from '../pages/guitar-building/fret-position-calculator/index.tsx'
import guitarRadius from '../pages/guitar-building/fretboard-radius-sagitta/index.tsx'
import guitarNeck from '../pages/guitar-building/neck-taper-width/index.tsx'
import guitarNutHeight from '../pages/guitar-building/nut-height-first-fret/index.tsx'
import guitarNutSpacing from '../pages/guitar-building/nut-spacing-slot-width/index.tsx'
import guitarPickup from '../pages/guitar-building/pickup-pole-spacing/index.tsx'
import guitarSaddle from '../pages/guitar-building/saddle-compensation/index.tsx'
import guitarScale from '../pages/guitar-building/scale-length-compare/index.tsx'
import guitarSet from '../pages/guitar-building/string-set-tension/index.tsx'
import guitarTension from '../pages/guitar-building/string-tension-calculator/index.tsx'

function published(result: { ok: boolean }, value: string | null | undefined): string {
	if (!result.ok || value == null) throw new Error('published example failed to compute')
	return value
}

const guide = FENDER_ELECTRIC_17TH[0]
const action = computeActionWorksheet({
	fretNumber: guide.fret,
	bass: guide.bassIn,
	treble: guide.trebleIn,
	unit: 'in',
})
const bridge = computeBridgePlacement({ scale: 25.5, compensation: 0.125, unit: 'in' })
const cardioid = computeCardioidSub({ frequencyHz: 80, temperature: 20, temperatureUnit: 'C' })
const fret = computeFretPositions({ scale: 25.5, scaleUnit: 'in', fretCount: 22 })
const radius = computeFretboardRadius({ mode: 'sagitta', radius: 7.25, width: 2.2, unit: 'in' })
const gain = computeGainStaging({ mode: 'analog-to-dbfs', dBu: 4, fsDbu: 24, applyRanePad: false })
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
const neck = computeNeckTaper({ x1: 0, w1: 1.65, x2: 12.75, w2: 2.062, x: 6.375, unit: 'in' })
const noise = computeNoiseDose({ bands: [{ levelDba: 85, hours: 8 }] })
const nutHeight = computeNutHeight({ method: 'open-1st', firstFretAction: 0.018, unit: 'in' })
const nutSpacing = computeNutSpacing({
	eToE: 1.406,
	unit: 'in',
	gauges: [0.01, 0.013, 0.017, 0.026, 0.036, 0.046],
	gaugeUnit: 'in',
})
const phantom = computePhantomBudget({
	rows: [
		{ label: 'condenser', mA: 4, count: 3 },
		{ label: 'DI', mA: 7, count: 2 },
	],
	budgetMa: null,
})
const pickup = computePickupPoles({ eToE: DUNCAN_TREMBUCKER_IN, unit: 'in', position: 'bridge' })
const saddle = computeSaddleCompensation({ scale: 25.5, centsError: 5, unit: 'in' })
const scale = computeScaleCompare({ nutToTwelfth: 12.75, unit: 'in', compareId: 'metric-650' })
const seventy = compute70vTap({ fireAlarm: false, voltage: VOLTAGE_70V, taps: [{ watts: 10, count: 1 }] })
const latency = computeShowLatency({
	stages: [{ label: 'buffer', samples: 32, sampleRate: 48000 }],
	includeAirPath: true,
})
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
const delay = computeSpeakerDelay({
	pathA: 30,
	pathB: 20,
	lengthUnit: 'm',
	temperature: 20,
	temperatureUnit: 'C',
	haasMs: 0,
	sampleRate: 48000,
})
const impedance = computeSpeakerImpedance({ mode: 'parallel', impedances: [8, 8] })
const stringSet = computeStringSet([
	{ name: 'E4', scale: 25.5, scaleUnit: 'in', frequencyHz: 329.6, uwLbPerIn: null, tableId: 'PL010' },
	{ name: 'G3', scale: 25.5, scaleUnit: 'in', frequencyHz: 196, uwLbPerIn: null, tableId: 'NW018' },
])
const tension = computeStringTension({
	scale: 25.5,
	scaleUnit: 'in',
	frequencyHz: 329.6,
	uwLbPerIn: null,
	tableId: 'PL010',
})
const sub = computeSubMainDelay({
	pathSub: 12,
	pathMain: 10,
	lengthUnit: 'm',
	temperature: 20,
	temperatureUnit: 'C',
	filterDelayMs: null,
	crossoverHz: 80,
})
const wireless = computeWirelessSpacing({ frequencyHz: 500e6, applyCoax: false })

const cases: Array<[string, () => ReactNode, string]> = [
	['70v-tap', () => audio70v({}), published(seventy, seventy.ok && !seventy.refused ? formatFixed(seventy.totalWatts, 1) : null)],
	['cardioid-sub-array', () => audioCardioid({}), published(cardioid, cardioid.ok ? formatMs(cardioid.rearDelayMs) : null)],
	['gain-staging-dbu-dbfs', () => audioGain({}), published(gain, gain.ok ? formatDb(gain.dBfs ?? Number.NaN) : null)],
	['max-spl', () => audioMaxSpl({}), published(maxSpl, maxSpl.ok ? formatFixed(maxSpl.wattsForTarget ?? Number.NaN, 1) : null)],
	['noise-dose', () => audioNoise({}), published(noise, noise.ok ? formatFixed(noise.niosh.dosePct, 1) : null)],
	['phantom-power-budget', () => audioPhantom({}), published(phantom, phantom.ok ? formatFixed(phantom.totalMa, 1) : null)],
	['show-latency', () => audioLatency({}), published(latency, latency.ok ? formatMs(latency.totalMs) : null)],
	['speaker-cable-loss', () => audioCable({}), published(cable, cable.ok ? formatDb(cable.attenDb) : null)],
	['speaker-delay', () => audioDelay({}), published(delay, delay.ok ? formatDelayMsDisplay(delay.t_set) : null)],
	['speaker-impedance', () => audioImpedance({}), published(impedance, impedance.ok ? formatOhms(impedance.zLoad) : null)],
	['sub-main-crossover-delay', () => audioSub({}), published(sub, sub.ok ? formatMs(sub.t_set) : null)],
	['wireless-antenna-spacing', () => audioWireless({}), published(wireless, wireless.ok ? formatFixed(wireless.quarterWave_m, 3) : null)],
	[
		'action-worksheet',
		() => guitarAction({}),
		published(action, action.ok ? `${formatInches(action.bass)} / ${formatInches(action.treble)}` : null),
	],
	['bridge-placement', () => guitarBridge({}), published(bridge, bridge.ok ? formatInches(bridge.speakingLength) : null)],
	['fret-position-calculator', () => guitarFret({}), published(fret, fret.ok ? formatScaleDisplay(fret.twelfthFret, 'in') : null)],
	['fretboard-radius-sagitta', () => guitarRadius({}), published(radius, radius.ok ? formatInches(radius.sagitta ?? Number.NaN) : null)],
	['neck-taper-width', () => guitarNeck({}), published(neck, neck.ok ? formatInches(neck.width) : null)],
	['nut-height-first-fret', () => guitarNutHeight({}), published(nutHeight, nutHeight.ok ? formatInches(nutHeight.firstFretAction) : null)],
	['nut-spacing-slot-width', () => guitarNutSpacing({}), published(nutSpacing, nutSpacing.ok ? formatInches(nutSpacing.gap) : null)],
	['pickup-pole-spacing', () => guitarPickup({}), published(pickup, pickup.ok ? formatInches(pickup.eToE_in) : null)],
	['saddle-compensation', () => guitarSaddle({}), published(saddle, saddle.ok ? formatInches(saddle.displacement) : null)],
	['scale-length-compare', () => guitarScale({}), published(scale, scale.ok ? formatInches(scale.sActual) : null)],
	['string-set-tension', () => guitarSet({}), published(stringSet, stringSet.ok ? formatLbf(stringSet.totalLbf) : null)],
	['string-tension-calculator', () => guitarTension({}), published(tension, tension.ok ? formatLbf(tension.tensionLbf) : null)],
]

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

function resultText(el: HTMLElement): string {
	return el.querySelector('[data-result-value], [data-delay-ms], [data-twelfth]')?.textContent ?? ''
}

describe('tool pages open on the published worked example', () => {
	it('shows that example result on load, and Start blank clears the inputs', () => {
		expect(cases).toHaveLength(24)
		for (const [id, Page, expected] of cases) {
			const el = mount(<Page />)
			const shown = resultText(el)
			expect(shown, id).toContain(expected)
			expect(shown.trim(), id).not.toMatch(/^—/)

			const blank = el.querySelector<HTMLButtonElement>('[data-start-blank]')
			expect(blank, id).toBeTruthy()
			act(() => {
				blank?.click()
			})
			const fields = [
				...el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('form input[type="text"], form textarea'),
			]
			expect(fields.length, id).toBeGreaterThan(0)
			for (const field of fields) {
				expect(field.value, `${id} ${field.id || field.className}`).toBe('')
			}
			expect(resultText(el).trim(), id).toMatch(/^—/)

			const load = el.querySelector<HTMLButtonElement>('[data-load-example]')
			act(() => {
				load?.click()
			})
			expect(resultText(el), `${id} load example`).toContain(expected)

			act(() => {
				root?.unmount()
			})
			root = null
			document.body.innerHTML = ''
		}
	})
})
