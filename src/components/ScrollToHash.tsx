import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToHash() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const scroll = () => {
      const el = document.getElementById(id)
      if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView()
    }
    scroll()
    const frame = window.requestAnimationFrame(scroll)
    const timer = window.setTimeout(scroll, 0)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [pathname, hash])

  return null
}
