// Pixel wipe for the theme toggle. The browser keeps a snapshot of the old
// page on screen; a coarse mask reveals the new theme in blocks that spread
// from the toggle. Reduced motion, or no View Transitions support, swaps
// immediately.

const CELL = 24
const DURATION = 500

let active = false

export function transitionTheme(origin, apply) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (active || reduce || typeof document.startViewTransition !== 'function') {
    if (!active) apply()
    return
  }

  active = true
  const mask = createMask(origin)
  document.body.append(mask.svg)
  document.documentElement.style.setProperty('--theme-pixel-duration', `${DURATION + 400}ms`)
  document.documentElement.classList.add('theme-pixel')

  const cleanup = () => {
    cancelAnimationFrame(mask.frame)
    mask.svg.remove()
    document.documentElement.classList.remove('theme-pixel')
    document.documentElement.style.removeProperty('--theme-pixel-duration')
    active = false
  }

  let transition
  try {
    transition = document.startViewTransition(() => apply())
  } catch {
    cleanup()
    apply()
    return
  }

  transition.ready.then(() => runWave(mask, transition)).catch(() => {})
  transition.finished.finally(cleanup)
}

function createMask(origin) {
  const w = window.innerWidth
  const h = window.innerHeight
  const cols = Math.ceil(w / CELL)
  const rows = Math.ceil(h / CELL)
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, cols, rows)

  const NS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.cssText = 'position:absolute;width:0;height:0'

  const mask = document.createElementNS(NS, 'mask')
  mask.id = 'theme-pixel-mask'
  mask.setAttribute('maskUnits', 'userSpaceOnUse')
  mask.setAttribute('x', '0')
  mask.setAttribute('y', '0')
  mask.setAttribute('width', String(cols * CELL))
  mask.setAttribute('height', String(rows * CELL))

  const image = document.createElementNS(NS, 'image')
  image.setAttribute('x', '0')
  image.setAttribute('y', '0')
  image.setAttribute('width', String(cols * CELL))
  image.setAttribute('height', String(rows * CELL))
  image.setAttribute('preserveAspectRatio', 'none')
  image.setAttribute('image-rendering', 'pixelated')
  image.style.imageRendering = 'pixelated'
  const href = canvas.toDataURL()
  image.setAttribute('href', href)
  image.setAttributeNS('http://www.w3.org/1999/xlink', 'href', href)

  mask.append(image)
  svg.append(mask)

  const originCol = origin.x / CELL
  const originRow = origin.y / CELL
  const cells = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const dist = Math.hypot(col + 0.5 - originCol, row + 0.5 - originRow)
      cells.push({ col, row, key: dist + Math.random() * 24.4 })
    }
  }
  cells.sort((a, b) => a.key - b.key)

  return { svg, image, ctx, cells, maxKey: cells[cells.length - 1].key, frame: 0 }
}

function runWave(mask, transition) {
  const { image, ctx, cells, maxKey } = mask
  ctx.fillStyle = '#fff'
  let index = 0
  const start = performance.now()

  const tick = (now) => {
    const t = Math.min(1, (now - start) / DURATION)
    const reach = (1 - (1 - t) ** 3) * maxKey
    let changed = false
    while (index < cells.length && cells[index].key <= reach) {
      const cell = cells[index++]
      ctx.fillRect(cell.col, cell.row, 1, 1)
      changed = true
    }
    if (changed) {
      const href = mask.ctx.canvas.toDataURL()
      image.setAttribute('href', href)
      image.setAttributeNS('http://www.w3.org/1999/xlink', 'href', href)
    }
    if (t < 1) {
      mask.frame = requestAnimationFrame(tick)
      return
    }
    try {
      transition.skipTransition()
    } catch {
      // already finished
    }
  }

  mask.frame = requestAnimationFrame(tick)
}
