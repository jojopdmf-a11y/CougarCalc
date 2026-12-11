// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import { FALLBACK_TITLE, LIVE_ROUTES, NOT_FOUND_META, canonicalUrl } from './routes.ts'

let root: Root | null = null

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  root = null
  document.body.innerHTML = ''
  document.head.querySelectorAll('[data-cougar-seo]').forEach((node) => node.remove())
  window.history.pushState({}, '', '/')
})

function renderAt(path: string) {
  if (!document.querySelector('meta[name="description"]')) {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'description')
    meta.setAttribute('content', FALLBACK_TITLE)
    document.head.appendChild(meta)
  }
  document.title = FALLBACK_TITLE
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
    await new Promise((resolve) => setTimeout(resolve, 50))
  })
}

describe('client-side head stays on the route catalog', () => {
  it('sets title, description, and canonical for home, a calculator, and about', async () => {
    const home = LIVE_ROUTES.find((route) => route.path === '/')!
    const delay = LIVE_ROUTES.find((route) => route.path.endsWith('/speaker-delay/'))!
    const about = LIVE_ROUTES.find((route) => route.path === '/about/')!
    const editing = LIVE_ROUTES.find((route) => route.path === '/podcast-editing/')!

    renderAt('/')
    await settle()
    expect(document.title).toBe(home.title)
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(home.description)
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonicalUrl('/'))

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/audio-live-sound/speaker-delay')
    await settle()
    expect(window.location.pathname).toBe('/audio-live-sound/speaker-delay/')
    expect(document.title).toBe(delay.title)
    expect(document.title).not.toBe(FALLBACK_TITLE)
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(delay.description)
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      canonicalUrl('/audio-live-sound/speaker-delay/'),
    )
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe(delay.title)

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/about')
    await settle()
    expect(window.location.pathname).toBe('/about/')
    expect(document.title).toBe(about.title)
    expect(document.title).not.toBe(FALLBACK_TITLE)
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(about.description)
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(canonicalUrl('/about/'))

    root?.unmount()
    document.body.innerHTML = ''
    renderAt('/podcast-editing')
    await settle()
    expect(window.location.pathname).toBe('/podcast-editing/')
    expect(document.title).toBe(editing.title)
    expect(document.title).not.toBe(FALLBACK_TITLE)
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(editing.description)
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      canonicalUrl('/podcast-editing/'),
    )
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toContain('/og-image.png')
  })

  it('marks unknown paths as noindex 404s', async () => {
    renderAt('/audio-live-sound/nope-tool')
    await settle()
    expect(document.title).toBe(NOT_FOUND_META.title)
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
    expect(document.querySelector('main')?.textContent).toContain('Page not found')
  })
})
