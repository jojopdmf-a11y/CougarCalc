import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SITE_NAME } from '../site.ts'

export function NotFoundPage() {
  useEffect(() => {
    const prevTitle = document.title
    document.title = `Page not found — ${SITE_NAME}`
    return () => {
      document.title = prevTitle
    }
  }, [])

  return (
    <section className="stub">
      <h1>Page not found</h1>
      <p>This URL is not a CougarCalc page.</p>
      <p>
        <Link to="/">Home</Link>
        {' · '}
        <Link to="/tools">Free tools</Link>
      </p>
    </section>
  )
}
