import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs.tsx'
import ToolIndex from '../components/ToolIndex.tsx'
import { useCanonicalSlash } from '../components/ToolPage.tsx'
import { GUITAR_CATEGORY, GUITAR_TOOLS, liveCount } from '../data/catalog.ts'
import { applyDocumentHead } from '../seo/applyHead.ts'
import { routeByPath } from '../seo/routes.ts'
import { SITE_NAME } from '../site.ts'

const GUITAR_HUB_DESCRIPTION =
  'Guitar-building calculators. Twelve tools.'

export function GuitarHubPage() {
  const slash = useCanonicalSlash()
  const { pathname } = useLocation()
  const catalog = routeByPath(pathname)
  useEffect(() => {
    applyDocumentHead(
      catalog ?? {
        path: pathname,
        title: `${GUITAR_CATEGORY.title} calculators — ${SITE_NAME}`,
        description: GUITAR_HUB_DESCRIPTION,
      },
    )
  }, [catalog, pathname])
  if (slash) return <Navigate to={slash} replace />
  const { live } = liveCount(GUITAR_TOOLS)
  return (
    <div className="tool-col">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Home' },
          { href: GUITAR_CATEGORY.href, label: GUITAR_CATEGORY.title },
        ]}
      />
      <p className="kicker">Category</p>
      <h1>{GUITAR_CATEGORY.title}</h1>
      <p className="lede">{GUITAR_CATEGORY.summary}</p>
      <p className="prose">
        {live} tools
      </p>
      <ToolIndex tools={GUITAR_TOOLS} />
      <p className="prose">
        <a href="/guitar-building/visualizer/">3D guitar visualizer (preview)</a>
      </p>
    </div>
  )
}
