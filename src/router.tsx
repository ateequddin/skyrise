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
    window.requestAnimationFrame(() => {
      if (hash) {
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior })
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    })
  }, [hash, pathname, search])

  return null
}

export function useRouter() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  return { pathname: `${pathname}${search}`, navigate }
}
