import { Children, useEffect, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { applyDocumentHead } from '../seo/applyHead.ts'
import { routeByPath } from '../seo/routes.ts'
import { SITE_NAME } from '../site.ts'
import Breadcrumbs, { type Crumb } from './Breadcrumbs.tsx'

export function useCanonicalSlash(): string | null {
  const { pathname, search, hash } = useLocation()
  if (pathname !== '/' && !pathname.endsWith('/')) return `${pathname}/${search}${hash}`
  return null
}

type WarningKind = 'warn' | 'irreversible'

type ToolPageProps = {
  title: string
  description: string
  kicker: string
  lede: string
  warning: string
  warningKind: WarningKind
  crumbs: Crumb[]
  fretPrint?: boolean
  children?: ReactNode
}

/**
 * Tool-page order: title, lede, calculator (inputs + result), then the full safety
 * note, then meaning, formula, example, assumptions, notes, FAQs, related, sources, disclaimer.
 * The first child is the calculator. A short safety line stays on the result card.
 */
export default function ToolPage({
  title,
  description,
  kicker,
  lede,
  warning,
  warningKind,
  crumbs,
  fretPrint = false,
  children,
}: ToolPageProps) {
  const slash = useCanonicalSlash()
  const { pathname } = useLocation()
  const pageTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`
  const catalog = routeByPath(pathname)

  useEffect(() => {
    applyDocumentHead(catalog ?? { path: pathname, title: pageTitle, description })
    if (fretPrint) document.body.classList.add('is-fret-page')
    return () => {
      document.body.classList.remove('is-fret-page')
    }
  }, [catalog, pageTitle, description, fretPrint, pathname])

  if (slash) return <Navigate to={slash} replace />

  const warningClass = warningKind === 'irreversible' ? 'safety safety-irreversible' : 'safety safety-warn'
  const nodes = Children.toArray(children).filter((child) => typeof child !== 'string' || child.trim() !== '')
  const [calculator, ...afterCalculator] = nodes

  return (
    <article className="tool-col">
      <Breadcrumbs items={crumbs} />
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      <p className="lede">{lede}</p>
      {calculator}
      <p className={`${warningClass} safety-detail`}>{warning}</p>
      {afterCalculator}
    </article>
  )
}
