import type { Ctx } from '../../core/screen/canvas'
import { FIRST, SAMPLES, type Sample } from './data'
import { drawer, GAP, type Feel, type Out } from './kit'

type Each = (s: Sample, x: number, y: number, st: number) => void

export function column(g: Ctx, w: number, tall: number, f: Feel, each: Each): Out {
  const [x0, y0, box] = drawer(g, w, SAMPLES.length * (tall + 1) - 1 + GAP)
  return [box, SAMPLES.map((s, i) => {
    const y = y0 + i * (tall + 1) + (i < FIRST ? 0 : GAP)
    each(s, x0 + f.jig(i), y, f.st(i))
    return [x0, y, w, tall]
  })]
}

export function grid(g: Ctx, cols: number, cw: number, ch: number, gap: number, f: Feel, each: Each): Out {
  const rows = Math.ceil(FIRST / cols), more = Math.ceil((SAMPLES.length - FIRST) / cols)
  const [x0, y0, box] = drawer(g, cols * (cw + gap) - gap, (rows + more) * (ch + gap) - gap + GAP)
  return [box, SAMPLES.map((s, i) => {
    const k = i < FIRST ? i : i - FIRST, x = x0 + k % cols * (cw + gap), y = y0 + ((k / cols | 0) + (i < FIRST ? 0 : rows)) * (ch + gap) + (i < FIRST ? 0 : GAP)
    each(s, x + f.jig(i), y, f.st(i))
    return [x, y, cw, ch]
  })]
}
