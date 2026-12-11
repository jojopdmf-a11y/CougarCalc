import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { applyDocumentHead } from '../seo/applyHead.ts'
import { isLegacyRedirectPath, NOT_FOUND_META, routeByPath } from '../seo/routes.ts'

export function RouteHead() {
  const { pathname, search, hash } = useLocation()
  const live = routeByPath(pathname)
  const redirecting = Boolean(live && live.path !== pathname)
  const skipNotFound = isLegacyRedirectPath(pathname)

  useEffect(() => {
    if (redirecting || skipNotFound) return
    applyDocumentHead(live ?? NOT_FOUND_META)
  }, [live, redirecting, skipNotFound])

  if (redirecting && live) {
    return <Navigate to={`${live.path}${search}${hash}`} replace />
  }
  return null
}
