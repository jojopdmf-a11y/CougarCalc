import { useEffect, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { applyDocumentHead } from '../seo/applyHead.ts'
import { routeByPath } from '../seo/routes.ts'
import { SITE_NAME } from '../site.ts'
import { useCanonicalSlash } from './ToolPage.tsx'

type SitePageProps = {
  title: string
  description: string
  kicker?: string
  children: ReactNode
}

export function SitePage({ title, description, kicker, children }: SitePageProps) {
  const slash = useCanonicalSlash()
  const { pathname } = useLocation()
  const pageTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`
  const catalog = routeByPath(pathname)

  useEffect(() => {
    applyDocumentHead(catalog ?? { path: pathname, title: pageTitle, description })
  }, [catalog, pageTitle, description, pathname])

  if (slash) return <Navigate to={slash} replace />

  return (
    <article className="tool-col site-page">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      {children}
    </article>
  )
}
