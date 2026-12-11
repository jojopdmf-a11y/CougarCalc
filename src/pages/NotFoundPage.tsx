import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="stub">
      <h1>Page not found</h1>
      <p>This URL is not a CougarCalc page.</p>
      <p>
        <Link to="/">Home</Link>
        {' · '}
        <Link to="/tools/">Free tools</Link>
      </p>
    </section>
  )
}
