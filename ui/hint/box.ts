import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import type { Sim } from '../../world/hunt/sim'
import { key } from '../parts/key'
import { panel } from '../parts/panel'
import { veil } from '../parts/veil'
import { bare, rich } from '../text/rich'
import { width } from '../text/text'

const PAD = 13, ROW = 16, CAP = 16, SEE = .6, THIN = .2, NEAR = 18

const size = (lines: string[], cap = 0) => [Math.max(...lines.map(l => width(bare(l)))) + cap + PAD * 2, (lines.length - 1) * ROW + 7 + PAD * 2]

export function behind({ fly }: Sim, lines: string[], y: number) {
  const [w, h] = size(lines)
  return Math.abs(fly.x - W / 2) < w / 2 + NEAR && Math.abs(fly.y - fly.h * .7 - y - h / 2) < h / 2 + NEAR
}

export function box(g: Ctx, lines: string[], y: number, a: number, tap?: boolean, thin = 0) {
  const cap = tap === undefined ? 0 : CAP, [w, h] = size(lines, cap)
  veil(g, to => panel(to, W - w >> 1, y, w, h, UI.border, UI.panel), (SEE + (THIN - SEE) * thin) * a)
  g.globalAlpha = a
  lines.forEach((l, i) => {
    const wide = width(bare(l)), x = W - wide - cap >> 1, base = y + PAD + 7 + i * ROW
    rich(g, l, x, base, W, UI.panel)
    if (cap) key(g, x + wide + 5, base - 9, 'A', tap)
  })
  g.globalAlpha = 1
}
