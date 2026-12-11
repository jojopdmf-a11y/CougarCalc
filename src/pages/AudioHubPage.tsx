import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs.tsx'
import ToolIndex from '../components/ToolIndex.tsx'
import { useCanonicalSlash } from '../components/ToolPage.tsx'
import { AUDIO_CATEGORY, AUDIO_TOOLS, liveCount } from '../data/catalog.ts'
import { applyDocumentHead } from '../seo/applyHead.ts'
import { routeByPath } from '../seo/routes.ts'
import { AUDIO_HUB_DESCRIPTION, SITE_NAME } from '../site.ts'

export function AudioHubPage() {
  const slash = useCanonicalSlash()
  const { pathname } = useLocation()
  const catalog = routeByPath(pathname)
  useEffect(() => {
    applyDocumentHead(
      catalog ?? {
        path: pathname,
        title: `${AUDIO_CATEGORY.title} calculators — ${SITE_NAME}`,
        description: AUDIO_HUB_DESCRIPTION,
      },
    )
  }, [catalog, pathname])
  if (slash) return <Navigate to={slash} replace />
  const { live } = liveCount(AUDIO_TOOLS)
  return (
    <div className="tool-col">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Home' },
          { href: AUDIO_CATEGORY.href, label: AUDIO_CATEGORY.title },
        ]}
      />
      <p className="kicker">Category</p>
      <h1>{AUDIO_CATEGORY.title}</h1>
      <p className="lede">{AUDIO_HUB_DESCRIPTION}</p>
      <p className="prose">
        {live} tools
      </p>
      <ToolIndex tools={AUDIO_TOOLS} />
    </div>
  )
}
