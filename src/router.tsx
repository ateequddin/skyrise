import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router-dom'

export { Link, useLocation }

export function RouterProvider({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <ScrollToLocation />
      {children}
    </BrowserRouter>
  )
}

function ScrollToLocation() {
  const { pathname, search, hash } = useLocation()

  useEffect(() => {
    let observer: MutationObserver | undefined
    let timeoutId: number | undefined
    const frameId = window.requestAnimationFrame(() => {
      if (!hash) {
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      }

      const scrollToTarget = () => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)))
        if (!target) return false
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        target.scrollIntoView({ behavior, block: 'start' })
        observer?.disconnect()
        if (timeoutId !== undefined) window.clearTimeout(timeoutId)
        return true
      }

      if (scrollToTarget()) return

      observer = new MutationObserver(() => {
        scrollToTarget()
      })
      observer.observe(document.body, { childList: true, subtree: true })
      timeoutId = window.setTimeout(() => observer?.disconnect(), 5000)
    })

    return () => {
      window.cancelAnimationFrame(frameId)
      observer?.disconnect()
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }, [hash, pathname, search])

  return null
}

export function useRouter() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  return { pathname: `${pathname}${search}`, navigate }
}
