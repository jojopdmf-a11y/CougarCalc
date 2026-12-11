import { useEffect, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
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
  const pageTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`

  useEffect(() => {
    const prevTitle = document.title
    document.title = pageTitle
    const meta = document.querySelector('meta[name="description"]')
    const prevDesc = meta?.getAttribute('content') ?? ''
    if (meta) meta.setAttribute('content', description)
    return () => {
      document.title = prevTitle
      if (meta) meta.setAttribute('content', prevDesc)
    }
  }, [pageTitle, description])

  if (slash) return <Navigate to={slash} replace />

  return (
    <article className="tool-col site-page">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      {children}
    </article>
  )
}
