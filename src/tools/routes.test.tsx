// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'

let root: Root | null = null

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  root = null
  document.body.innerHTML = ''
  window.history.pushState({}, '', '/')
})

function renderAt(path: string) {
  window.history.pushState({}, '', path)
  const el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  act(() => {
    root?.render(<App />)
  })
}

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 200))
  })
}

const retiredNames = [
  'Podcast Stripper',
  'Fixer Mixer',
  'Lil Leveler',
  'PodStudio',
  'PodStripper',
  'PodProducer',
  'PodLeveler',
  'FixerMixer',
  'LilLeveler',
  'Podcast Suite',
]

function expectPodParlorWithoutCheckout() {
  const text = document.body.textContent ?? ''
  const html = document.body.innerHTML
  expect(text).toContain('PodParlor')
  expect(text).toContain('Join the list')
  expect(text).not.toContain('ClubPod')
  expect(html.toLowerCase()).not.toContain('clubpod')
  expect(text).not.toContain('Buy')
  expect(text).not.toMatch(/\$\d/)
  for (const name of retiredNames) {
    expect(text).not.toContain(name)
  }
}

describe('existing routes stay mounted beside the calculators', () => {
  it('keeps home, apps, buy, and the guitar visualizer', async () => {
    renderAt('/')
    expect(document.body.textContent).toContain('TheStrip')
    expect(document.body.textContent).toContain('TheDecks')
    expect(document.body.textContent).toContain('TheCut')
    expect(document.body.textContent).toContain('TheRoof')
    expect(document.body.textContent).toContain('TheValet')
    expect(document.body.textContent).toContain('Preview')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/apps')
    expect(document.body.textContent).toContain('The Lounge')
    expect(document.body.textContent).toContain('TheStrip')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/apps/the-cut')
    expect(document.body.textContent).toContain('chapter markers')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/apps/podcast-stripper')
    await settle()
    expect(document.body.textContent).toContain('Music/SFX')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/apps/fixer-mixer')
    await settle()
    expect(document.body.textContent).toContain('record-and-mix')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/apps/lil-leveler')
    await settle()
    expect(document.body.textContent).toContain('loudness')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/buy')
    expect(document.body.textContent).toContain('Coming soon')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/buy/success')
    expectPodParlorWithoutCheckout()

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/guitar-building/visualizer')
    await settle()
    expect(document.body.textContent).not.toContain('Coming soon')
    expect(document.body.textContent).toMatch(/3D electric guitar visualizer|Loading viewer/)
  })

  it('serves the audio hub, a live tool with a trailing slash, and coming soon for unknown slugs', async () => {
    renderAt('/audio-live-sound')
    await settle()
    expect(window.location.pathname).toBe('/audio-live-sound/')
    expect(document.body.textContent).toContain('12 tools')
    expect(document.body.textContent).not.toContain('prototype')

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/audio-live-sound/speaker-delay')
    await settle()
    expect(window.location.pathname).toBe('/audio-live-sound/speaker-delay/')
    expect(document.body.textContent).toContain('Speaker delay')
    expect(document.body.textContent).not.toContain('prototype')
    expect(document.body.textContent).toContain('Geometric delay is valid at one seat.')

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/guitar-building/not-a-calculator')
    await settle()
    expect(document.body.textContent).toContain('Coming soon')
  })
})
