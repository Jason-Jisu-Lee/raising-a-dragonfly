import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { width } from '../text/text'
import type { Look } from './look'
import { pop } from './pop'

const WAIT = .4, DRAW = 1.2, STAY = 1.5, FADE = 1

function rule(g: Ctx, x: number, y: number, str: string, u: number) {
  const n = u > 0 && u < DRAW + STAY + FADE && Math.round(width(str) * (1 - (1 - clamp(u / DRAW)) ** 2))
  if (!n) return
  g.globalAlpha = clamp((DRAW + STAY + FADE - u) / FADE)
  g.fillStyle = UI.panel
  g.fillRect(x - 1, y - 1, n + 2, 3)
  g.fillStyle = UI.gold
  g.fillRect(x, y, n, 1)
  g.globalAlpha = 1
}

export const underline: Look = (g, a, c, r, draw, s, got) => {
  pop(g, a, draw, s.box)
  rule(g, s.x, s.y + 3, s.name, a - WAIT)
  rule(g, s.x, s.y + 3, s.name, r)
  if (s.n > 1) rule(g, s.cx, s.cy + 3, `${got} / ${s.n}`, c * 2)
}
