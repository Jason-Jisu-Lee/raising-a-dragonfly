import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { LOW, Y } from '../../ui/shop/plan'
import { FIRST, SAMPLES, type Sample } from './data'
import { drawer, GAP, IN, SPLIT, type Feel, type Out, type Rect } from './kit'

type Each = (s: Sample, x: number, y: number, st: number) => void

const MOST = LOW - Y - IN * 2

export function grid(g: Ctx, cols: number, cw: number, ch: number, gap: number, f: Feel, each: Each): Out {
  const rows = Math.ceil(FIRST / cols), pitch = ch + GAP, w = cols * (cw + gap) - gap
  const full = (rows + Math.ceil((SAMPLES.length - FIRST) / cols)) * pitch - GAP + SPLIT, h = Math.min(MOST, full), over = full - h
  const [x0, y0, box] = drawer(g, w + (over && 4), h)
  f.top = clamp(f.top, 0, over)
  g.save()
  g.beginPath()
  g.rect(x0 - 2, y0, w + 4, h)
  g.clip()
  const hits = SAMPLES.map((s, i): Rect => {
    const k = i < FIRST ? i : i - FIRST + rows * cols, x = x0 + k % cols * (cw + gap), y = y0 + (k / cols | 0) * pitch + (i < FIRST ? 0 : SPLIT) - f.top, a = Math.max(y, y0), b = Math.min(y + ch, y0 + h)
    if (b <= a) return [0, 0, 0, 0]
    each(s, x + f.jig(i), y, f.st(i))
    return [x, a, cw, b - a]
  })
  g.restore()
  if (over) {
    const thumb = Math.max(8, Math.round(h * h / full))
    g.fillStyle = UI.line
    g.fillRect(x0 + w + 2, y0, 2, h)
    g.fillStyle = UI.dim
    g.fillRect(x0 + w + 2, y0 + Math.round(f.top / over * (h - thumb)), 2, thumb)
  }
  return [box, hits, pitch]
}

export const column = (g: Ctx, w: number, tall: number, f: Feel, each: Each) => grid(g, 1, w, tall, 0, f, each)
