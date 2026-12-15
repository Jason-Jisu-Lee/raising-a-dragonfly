import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { width } from '../text/text'
import { HI, swell, tally, type Look } from './look'
import { pop } from './pop'

const WIPE = .25, SEE = .7

function bar(g: Ctx, str: string, x: number, y: number, t: number, k: number) {
  if (!k) return
  g.globalAlpha = k * SEE
  g.fillStyle = HI
  g.fillRect(x - 3, y - 9, Math.round((width(str) + 6) * clamp(t / WIPE)), 12)
  g.globalAlpha = 1
}

export const band: Look = (g, a, c, r, draw, s, got) => {
  bar(g, s.name, s.x, s.y, r >= 0 ? r : a - .3, Math.max(swell(a - .3, .2, 2.5, 1.2), swell(r, .2, 1.4, 1)))
  if (s.n > 1) bar(g, tally(s, got), s.cx, s.cy, c, swell(c, .15, .9, .8))
  pop(g, a, draw, s.box)
}
