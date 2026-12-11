import { Link } from 'react-router-dom'

const links = [
  { to: '/tools/', label: 'Free Tools' },
  { to: '/audio-live-sound/', label: 'Audio' },
  { to: '/guitar-building/', label: 'Guitar' },
  { to: '/apps/', label: 'PodParlor' },
  { to: '/podcast-editing/', label: 'Podcast Editing' },
  { to: '/about/', label: 'About' },
  { to: '/methodology/', label: 'Methodology' },
  { to: '/privacy/', label: 'Privacy' },
  { to: '/about/#contact', label: 'Contact' },
]

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav className="footer-nav" aria-label="Footer">
        {links.map((link) => (
          <Link key={link.to} to={link.to}>
            {link.label}
          </Link>
        ))}
      </nav>
      <p>© 2026 CougarCalc</p>
    </footer>
  )
}
