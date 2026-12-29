import { Link } from 'react-router-dom'
import { PODPARLOR_SITE } from '../podparlor'

const links: Array<{ to?: string; href?: string; label: string }> = [
  { to: '/tools/', label: 'Free Tools' },
  { to: '/audio-live-sound/', label: 'Audio' },
  { to: '/guitar-building/', label: 'Guitar' },
  { href: PODPARLOR_SITE, label: 'PodParlor' },
  { to: '/apps/', label: 'Apps' },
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
        {links.map((link) =>
          link.href ? (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ) : (
            <Link key={link.to} to={link.to!}>
              {link.label}
            </Link>
          ),
        )}
      </nav>
      <p>© 2026 CougarCalc</p>
    </footer>
  )
}
