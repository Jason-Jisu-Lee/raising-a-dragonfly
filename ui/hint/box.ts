import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import type { Sim } from '../../world/hunt/sim'
import { key } from '../parts/key'
import { panel } from '../parts/panel'
import { veil } from '../parts/veil'
import { bare, rich } from '../text/rich'
import { width } from '../text/text'

const PAD = 13, ROW = 16, CAP = 16, SEE = .6, THIN = .2, NEAR = 18, GAP = 8

const size = (lines: string[], cap = 0) => [Math.max(...lines.map(l => width(bare(l)))) + cap + PAD * 2, (lines.length - 1) * ROW + 7 + PAD * 2]
const place = (w: number, from: number) => Math.min(W - w - 4, Math.max(W - w >> 1, from + GAP))

export function behind({ fly }: Sim, lines: string[], y: number, from = 0) {
  const [w, h] = size(lines), x = place(w, from)
  return Math.abs(fly.x - x - w / 2) < w / 2 + NEAR && Math.abs(fly.y - fly.h * .7 - y - h / 2) < h / 2 + NEAR
}

export function box(g: Ctx, lines: string[], y: number, a: number, tap?: boolean, thin = 0, from = 0) {
  const cap = tap === undefined ? 0 : CAP, [w, h] = size(lines, cap), left = place(w, from)
  veil(g, to => panel(to, left, y, w, h, UI.border, UI.panel), (SEE + (THIN - SEE) * thin) * a)
  g.globalAlpha = a
  lines.forEach((l, i) => {
    const wide = width(bare(l)), x = left + (w - wide - cap >> 1), base = y + PAD + 7 + i * ROW
    rich(g, l, x, base, W, UI.panel)
    if (cap) key(g, x + wide + 5, base - 9, 'A', tap)
  })
  g.globalAlpha = 1
}
