import { useEffect, useRef } from 'react'

// Each letter is a colour, drawn as one square pixel. "." is empty.
const SLEIGH = [
  '.........rrrrrr...............',
  '.....wwrrrrrrrr...............',
  '.....rw..rrrrrr...............',
  '.....ww...wwwwwww.............',
  '.....rr....wwssks.............',
  '.....rr....wwsssss............',
  '...yyrrrr..wwwwww.............',
  '..ddddrrrrrrrwwww.............',
  '.ddddddrrrrrrwwww.............',
  '.dbbddd.rrrrrrrrrwGGG.yy......',
  'yybbddd.rrrrrrrrrwGGG.yyy.....',
  'yyyyyyy.dddddddddr.yyyy.......',
  '.yyyyyyyyyyyyyyyyyyyyyy.......',
  '.rrrrrrrrrrrrrrrrrrrrrr.......',
  '.rrRRRRRRRRRRRRRRRRRRRr.yyy...',
  '...rrrrrrrrrrrrrrrrrrr....y...',
  '.....y............y.......y...',
  '.....y............y......y....',
  '..yyyyyyyyyyyyyyyyyyyyyyy.....',
  '..............................',
]
const DEER = [
  '...................w....',
  '.............www...w....',
  '...............w..ww....',
  '...............w..w.ww..',
  '................www.....',
  '.................w......',
  '.................bbkb...',
  '.................bbbbddr',
  '...............bybbbbdd.',
  '...ww.........bbyyy.....',
  '...wwbbbbbbbbbbby.......',
  '....bbbbbbbbbbbbb.......',
  '....bbddddddddddb.......',
  '........wwwwwww.........',
  '........................',
  '........................',
  '........................',
]
const LEGS = [
  [
    '....ddd........dd.......',
    '..ddd...........ddd.....',
    'ddd...............ddd...',
    '........................',
  ],
  [
    '......dd......dd........',
    '......dd......dd........',
    '.......ddd..ddd.........',
    '........................',
  ],
]
const COLOURS = { r: '#f5140f', R: '#c40d0a', w: '#e4e6e8', s: '#f8cfae', k: '#222222', y: '#ffc800', b: '#965a32', d: '#732800', G: '#0fa04b' }
const CELL = 3 // px per pixel block
const COLS = 62
const ROWS = 20
const DURATION = 8 // seconds

// Plays once, and only if the site was opened on the home page.
let pending = window.location.pathname === import.meta.env.BASE_URL

export default function Santa() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!pending || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)
    ctx.font = 'bold 12px monospace' // sparkle trail
    ctx.textBaseline = 'top'

    const scale = Math.min(1, w / 700) // shrink on phones
    const width = COLS * CELL * scale

    const sprite = (rows, col, row) =>
      rows.forEach((line, y) =>
        [...line].forEach((c, x) => {
          if (c === '.') return
          ctx.fillStyle = COLOURS[c]
          ctx.fillRect((col + x) * CELL, (row + y) * CELL, CELL, CELL)
        }),
      )

    let frame
    let start
    const draw = (now) => {
      start ??= now
      const t = (now - start) / 1000
      const x = -width + (w + width * 2) * (t / DURATION)
      const y = h - ROWS * CELL * scale - 30 + Math.sin(t * 3) * 10
      const gait = Math.floor(t * 8) % 2
      ctx.clearRect(0, 0, w, h)

      // sparkle trail
      for (let i = 0; i < 40; i++) {
        ctx.globalAlpha = (1 - i / 40) * (0.5 + 0.5 * Math.sin(t * 12 + i * 2))
        ctx.fillStyle = i % 3 ? '#ffc93c' : '#f8f9fa'
        ctx.fillText(i % 2 ? '*' : '+', x - i * 8 * scale, y + (12 * CELL + Math.sin(i * 7 + t * 4) * 4 * CELL) * scale)
      }
      ctx.globalAlpha = 1

      ctx.save()
      ctx.translate(x, y)
      ctx.scale(scale, scale)
      sprite(SLEIGH, 0, 0)
      // reins, from Santa's glove to the reindeer
      ctx.fillStyle = COLOURS.y
      for (let c = 21; c < 55; c++) ctx.fillRect(c * CELL, (c < 27 ? 9 : c < 48 ? 10 : 9) * CELL, CELL, CELL)
      sprite(DEER, 38, 1 - gait)
      sprite(LEGS[gait], 38, 15 - gait)
      ctx.restore()

      if (t < DURATION) frame = requestAnimationFrame(draw)
      else {
        pending = false
        ctx.clearRect(0, 0, w, h)
      }
    }
    frame = requestAnimationFrame(draw)

    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />
}
