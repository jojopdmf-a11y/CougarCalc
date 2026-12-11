// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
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

function footerLink(href: string) {
  return document.querySelector(`.site-footer a[href="${href}"]`)
}

describe('launch site shell', () => {
  it('keeps PodParlor on home and presents the free toolbox below it', () => {
    renderAt('/')
    const text = document.body.textContent ?? ''
    expect(text).toContain('PodParlor')
    const parlor = text.indexOf('The rooms')
    const tools = text.indexOf('Twenty-four browser calculators')
    expect(parlor).toBeGreaterThan(-1)
    expect(tools).toBeGreaterThan(parlor)
    expect(text).toContain('Audio / live sound')
    expect(text).toContain('Guitar building')
    expect(text).toContain('3D guitar visualizer (preview)')
    expect(text).not.toContain('(spike)')
  })

  it('relabels the guitar visualizer as a preview on /tools and the guitar index', async () => {
    renderAt('/tools')
    expect(document.body.textContent).toContain('3D guitar visualizer (preview)')
    expect(document.body.textContent).not.toContain('(spike)')

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/guitar-building/')
    await settle()
    expect(document.body.textContent).toContain('3D guitar visualizer (preview)')
    expect(document.body.textContent).not.toContain('(spike)')

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/guitar-building/visualizer')
    await settle()
    const visualizer = document.body.textContent ?? ''
    if (!visualizer.includes('Loading viewer')) {
      expect(visualizer).toContain('Visualizer (preview)')
      expect(visualizer).not.toContain('Visualizer spike')
    }
    const visualizerSrc = readFileSync('src/pages/GuitarVisualizerPage.tsx', 'utf8')
    expect(visualizerSrc).toContain('Visualizer (preview)')
    expect(visualizerSrc).not.toContain('Visualizer spike')
  })

  it('uses a header Contact button that lands on the about contact section', async () => {
    renderAt('/')
    const contact = document.querySelector('.site-header a.btn')
    expect(contact?.textContent?.trim()).toBe('Contact')
    expect(contact?.getAttribute('href')).toBe('/about/#contact')
    expect(document.querySelector('.site-header')?.textContent).not.toContain('Join the list')

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/about#contact')
    await settle()
    expect(window.location.pathname).toBe('/about/')
    expect(window.location.hash).toBe('#contact')
    const section = document.getElementById('contact')
    expect(section).toBeTruthy()
    expect(section?.querySelector('a[href="mailto:hello@cougarcalc.com"]')).toBeTruthy()
  })

  it('serves a real about page with a #contact section', async () => {
    renderAt('/about')
    await settle()
    expect(window.location.pathname).toBe('/about/')
    const text = document.body.textContent ?? ''
    expect(text).not.toContain('Local Mac apps. Keep this page short.')
    expect(text).toContain('free browser-based calculators')
    expect(text).toContain('PodParlor')
    expect(document.getElementById('contact')?.textContent).toContain('hello@cougarcalc.com')
  })

  it('serves privacy at /privacy and /privacy/', async () => {
    renderAt('/privacy')
    await settle()
    expect(window.location.pathname).toBe('/privacy/')
    const text = document.body.textContent ?? ''
    expect(text).toContain('Privacy')
    expect(text).toMatch(/analytics scripts or tracking cookies/i)
    expect(text).toMatch(/locally in your browser/i)
    expect(text).toContain('hello@cougarcalc.com')

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/privacy/')
    await settle()
    expect(window.location.pathname).toBe('/privacy/')
    expect(document.body.textContent).toContain('not sent to a CougarCalc server')
  })

  it('serves methodology at /methodology and /methodology/', async () => {
    renderAt('/methodology')
    await settle()
    expect(window.location.pathname).toBe('/methodology/')
    const text = document.body.textContent ?? ''
    expect(text).toContain('Methodology')
    expect(text).toMatch(/published acoustic, audio, or luthier/i)
    expect(text).toContain('worked example')
    expect(text).toContain('Primary sources')
    expect(text).toMatch(/educational \/ reference disclaimer/i)

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/methodology/')
    await settle()
    expect(window.location.pathname).toBe('/methodology/')
    expect(document.body.textContent).toContain('fails closed')
  })

  it('renders footer links and the 2026 copyright', () => {
    renderAt('/')
    expect(footerLink('/tools/')?.textContent).toBe('Free Tools')
    expect(footerLink('/audio-live-sound/')?.textContent).toBe('Audio')
    expect(footerLink('/guitar-building/')?.textContent).toBe('Guitar')
    expect(footerLink('/apps/')?.textContent).toBe('PodParlor')
    expect(footerLink('/about/')?.textContent).toBe('About')
    expect(footerLink('/methodology/')?.textContent).toBe('Methodology')
    expect(footerLink('/privacy/')?.textContent).toBe('Privacy')
    expect(footerLink('/about/#contact')?.textContent).toBe('Contact')
    expect(document.querySelector('.site-footer')?.textContent).toContain('© 2026 CougarCalc')
  })

  it('shows a 404 for unknown routes instead of redirecting home', async () => {
    renderAt('/this-page-does-not-exist')
    await settle()
    expect(window.location.pathname).toBe('/this-page-does-not-exist')
    const main = document.querySelector('main')
    expect(main?.textContent).toContain('Page not found')
    expect(main?.textContent).not.toContain('Coming soon')
    expect(main?.querySelector('a[href="/"]')).toBeTruthy()
    expect(main?.querySelector('a[href="/tools/"]')).toBeTruthy()
    expect(document.body.textContent).not.toContain('TheStrip')
  })
})
