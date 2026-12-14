import { useEffect, useRef } from 'react'

// Plays once, and only if the site was opened on the home page.
let pending = window.location.pathname === import.meta.env.BASE_URL

export default function Snowfall() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!pending || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d')
    const w = (canvas.width = canvas.clientWidth)
    const h = (canvas.height = canvas.clientHeight)
    const flakes = Array.from({ length: Math.min(160, w / 8) }, () => ({
      x: Math.random() * w,
      y: -Math.random() * h, // start above the screen
      r: Math.random() * 2 + 1,
      v: h / 5 + Math.random() * (h / 4), // px per second
      p: Math.random() * Math.PI * 2, // sway and sparkle offset
    }))

    let frame
    let start
    const draw = (now) => {
      start ??= now
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, w, h)
      // white on dark, pale blue on light so it stays visible
      ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#fff' : '#8fb8de'

      let visible = false
      for (const f of flakes) {
        const y = f.y + f.v * t
        if (y > h) continue
        visible = true
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5 + f.p)
        ctx.beginPath()
        ctx.arc(f.x + Math.sin(t + f.p) * 15, y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (visible) frame = requestAnimationFrame(draw)
      else pending = false
    }
    frame = requestAnimationFrame(draw)

    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />
}
