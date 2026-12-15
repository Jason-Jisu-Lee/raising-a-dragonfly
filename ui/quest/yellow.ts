import { swell, tally, tint, type Look } from './look'
import { pop } from './pop'

export const yellow: Look = (g, a, c, r, draw, s, got) => {
  pop(g, a, draw, s.box)
  tint(g, s.name, s.x, s.y, Math.max(swell(a - .3, .3, 2.5, 1.2), swell(r, .4, 1.2, 1)))
  if (s.n > 1) tint(g, tally(s, got), s.cx, s.cy, swell(c, .15, .8, .8))
}
