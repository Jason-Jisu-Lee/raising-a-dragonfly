import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { swell, type Look } from './look'
import { pop } from './pop'

const WAIT = .4, IN = .8, STAY = 2.5, OUT = 1.2

function mark(g: Ctx, x: number, y: number, k: number) {
  if (!k) return
  g.globalAlpha = k
  for (let o = 1; o >= 0; o--) {
    g.fillStyle = o ? UI.panel : UI.gold
    for (let i = -o; i < 4 + o; i++) {
      const h = 3 + o - Math.max(0, i - o)
      g.fillRect(x + i, y - h, 1, 2 * h + 1)
    }
  }
  g.globalAlpha = 1
}

export const marker: Look = (g, a, c, r, draw, s) => {
  pop(g, a, draw, s.box)
  mark(g, s.x - 7, s.y - 4, Math.max(swell(a - WAIT, IN, STAY, OUT), swell(r, IN, STAY - 1, OUT)))
  if (s.n > 1) mark(g, s.x - 7, s.cy - 4, swell(c, .4, 1, .8))
}
