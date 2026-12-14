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

// Santa's wishes, picked at random on click
const LINES = [
  'Ho ho ho!',
  'Merry Christmas!',
  'All I want for Christmas is a job for Jason.',
  "Jason's been good this year. Hire him?",
  'Need a product designer? I know a guy.',
  'Skip the socks. Send Jason an interview.',
  "He's on my nice list. Add him to your shortlist.",
  'Got an open role? Jason would love to chat.',
  'My elves checked his portfolio. Twice.',
  'Unwrap a designer this year: say hi to Jason!',
  'Scroll down, then email him. Santa said so.',
]
// pixel font, loaded by the <link> in the component
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans&display=swap'
const FONT = "14px 'Pixelify Sans', monospace"
const PX = 2 // bubble pixel size

// Pixel speech bubble with stepped corners; (x, y) is the tip of its tail.
function bubble(ctx, text, x, y, screenWidth) {
  ctx.font = FONT
  ctx.textBaseline = 'top'
  const lines = ['']
  for (const word of text.split(' ')) {
    const next = `${lines.at(-1)} ${word}`.trim()
    if (ctx.measureText(next).width > 190 && lines.at(-1)) lines.push(word)
    else lines[lines.length - 1] = next
  }
  const cols = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width)) / PX) + 10 // width in bubble pixels
  const rows = lines.length * 8 + 8
  const left = Math.round(Math.max(0, Math.min(x - 8 * PX, screenWidth - cols * PX)))
  const top = y - (rows + 3) * PX
  const tail = Math.max(4, Math.min(cols - 10, Math.round((x - left) / PX) + 2))
  const rect = (colour, cx, cy, cw = 1, ch = 1) => {
    ctx.fillStyle = colour
    ctx.fillRect(left + cx * PX, top + cy * PX, cw * PX, ch * PX)
  }
  const line = '#000'
  const fill = '#fff'
  const shade = '#d9dbf8'
  const tint = '#eff0ff'
  rect(fill, 3, 1, cols - 6, rows - 2)
  rect(fill, 2, 2, cols - 4, rows - 4)
  rect(fill, 1, 3, cols - 2, rows - 6)
  // shading along the bottom
  rect(tint, 3, rows - 3, cols - 6)
  rect(shade, 3, rows - 2, cols - 6)
  for (const cx of [1, cols - 2]) {
    rect(tint, cx, rows - 5)
    rect(shade, cx, rows - 4)
  }
  for (const cx of [2, cols - 3]) {
    rect(tint, cx, rows - 4)
    rect(shade, cx, rows - 3)
  }
  // outline with stepped corners
  rect(line, 3, 0, cols - 6)
  rect(line, 3, rows - 1, cols - 6)
  rect(line, 0, 3, 1, rows - 6)
  rect(line, cols - 1, 3, 1, rows - 6)
  for (const [cx, cy] of [[1, 2], [2, 1]]) {
    for (const px of [cx, cols - 1 - cx]) {
      rect(line, px, cy)
      rect(line, px, rows - 1 - cy)
    }
  }
  // tail
  rect(tint, tail, rows - 2, 5)
  rect(shade, tail, rows - 1, 5)
  rect(tint, tail + 1, rows - 1, 3)
  rect(shade, tail + 1, rows, 3)
  rect(shade, tail, rows + 1, 2)
  rect(line, tail, rows)
  rect(line, tail + 4, rows)
  rect(line, tail - 1, rows + 1)
  rect(line, tail + 2, rows + 1, 2)
  rect(line, tail, rows + 2, 2)
  ctx.fillStyle = line
  // centre the letters in the whole bubble, ignoring the bottom shading
  ctx.textBaseline = 'alphabetic'
  const capHeight = ctx.measureText('H').actualBoundingBoxAscent
  const first = top + (rows * PX) / 2 - (lines.length - 1) * 4 * PX + capHeight / 2
  lines.forEach((l, i) => ctx.fillText(l, left + 5 * PX, Math.round(first + i * 8 * PX)))
  ctx.textBaseline = 'top' // the sparkle trail expects this
}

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
    ctx.textBaseline = 'top'
    document.fonts.load(FONT) // have it ready before the first click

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
    let santa // where Santa is on screen right now
    let sayUntil = 0
    let message = ''
    // The canvas lets clicks through, so hit-test on the window instead.
    const over = (e) =>
      santa && e.clientX >= santa.x && e.clientX <= santa.x + santa.w && e.clientY >= santa.y && e.clientY <= santa.y + santa.h
    const click = (e) => {
      if (!over(e)) return
      e.preventDefault() // don't also open the card underneath
      e.stopPropagation()
      const others = LINES.filter((l) => l !== message) // never the same twice in a row
      message = others[Math.floor(Math.random() * others.length)]
      sayUntil = performance.now() + 3000
    }
    const move = (e) => {
      document.documentElement.style.cursor = over(e) ? 'pointer' : ''
    }
    const stop = () => {
      window.removeEventListener('click', click, true)
      window.removeEventListener('pointermove', move)
      document.documentElement.style.cursor = ''
    }
    window.addEventListener('click', click, true)
    window.addEventListener('pointermove', move)
    const draw = (now) => {
      start ??= now
      const t = (now - start) / 1000
      const x = -width + (w + width * 2) * (t / DURATION)
      const y = h - ROWS * CELL * scale - 30 + Math.sin(t * 3) * 10
      const gait = Math.floor(t * 8) % 2
      ctx.clearRect(0, 0, w, h)

      // sparkle trail
      ctx.font = 'bold 12px monospace'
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

      santa = { x, y, w: 27 * CELL * scale, h: ROWS * CELL * scale }
      if (now < sayUntil) bubble(ctx, message, x + 14 * CELL * scale, Math.round(y - 2), w)

      if (t < DURATION) frame = requestAnimationFrame(draw)
      else {
        pending = false
        stop()
        ctx.clearRect(0, 0, w, h)
      }
    }
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      stop()
    }
  }, [])

  return (
    <>
      <link rel="stylesheet" href={FONT_URL} precedence="default" />
      <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />
    </>
  )
}
