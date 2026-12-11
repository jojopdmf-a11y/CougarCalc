import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { RouteHead } from './components/RouteHead'
import { ScrollToHash } from './components/ScrollToHash'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { roomBySlug } from './podparlor'
import { AppsIndexPage } from './pages/AppsIndexPage'
import { PodParlorRoomPage } from './pages/PodParlorRoomPage'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { MethodologyPage } from './pages/MethodologyPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PodcastEditingPage } from './pages/PodcastEditingPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { AUDIO_TOOL_PAGES } from './audioToolPages.ts'
import { GUITAR_TOOL_PAGES } from './guitarToolPages.ts'
import { AudioHubPage } from './pages/AudioHubPage.tsx'
import { GuitarHubPage } from './pages/GuitarHubPage.tsx'
import { ToolsIndexPage } from './pages/ToolsIndexPage.tsx'
import './styles/global.css'

function AudioToolRoute() {
  const { slug = '' } = useParams()
  const Page = AUDIO_TOOL_PAGES[slug]
  if (!Page) return <NotFoundPage />
  return (
    <Suspense fallback={<section className="stub"><h1>Loading calculator…</h1></section>}>
      <Page />
    </Suspense>
  )
}

function GuitarToolRoute() {
  const { slug = '' } = useParams()
  const Page = GUITAR_TOOL_PAGES[slug]
  if (!Page) return <NotFoundPage />
  return (
    <Suspense fallback={<section className="stub"><h1>Loading calculator…</h1></section>}>
      <Page />
    </Suspense>
  )
}

const GuitarVisualizerPage = lazy(() =>
  import('./pages/GuitarVisualizerPage').then((m) => ({ default: m.GuitarVisualizerPage })),
)

function PodParlorRoomRoute() {
  const { slug = '' } = useParams()
  const room = roomBySlug(slug)
  if (!room) return <NotFoundPage />
  return <PodParlorRoomPage room={room} />
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToHash />
      <RouteHead />
      <div className="wrap">
        <SiteHeader />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/apps" element={<AppsIndexPage />} />
            <Route path="/apps/podcast-stripper" element={<Navigate to="/apps/the-strip/" replace />} />
            <Route path="/apps/fixer-mixer" element={<Navigate to="/apps/the-decks/" replace />} />
            <Route path="/apps/lil-leveler" element={<Navigate to="/apps/the-roof/" replace />} />
            <Route path="/apps/:slug" element={<PodParlorRoomRoute />} />
            <Route path="/tools" element={<ToolsIndexPage />} />
            <Route path="/audio-live-sound" element={<AudioHubPage />} />
            <Route path="/audio-live-sound/:slug" element={<AudioToolRoute />} />
            <Route path="/guitar-building" element={<GuitarHubPage />} />
            <Route
              path="/guitar-building/visualizer"
              element={
                <Suspense
                  fallback={
                    <section className="stub">
                      <h1>3D electric guitar visualizer</h1>
                      <p>Loading viewer…</p>
                    </section>
                  }
                >
                  <GuitarVisualizerPage />
                </Suspense>
              }
            />
            <Route path="/guitar-building/:slug" element={<GuitarToolRoute />} />
            <Route path="/podcast-editing" element={<PodcastEditingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/methodology" element={<MethodologyPage />} />
            <Route path="/buy" element={<Navigate to="/apps/" replace />} />
            <Route path="/buy/success" element={<Navigate to="/apps/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <SiteFooter />
      </div>
    </BrowserRouter>
  )
}
