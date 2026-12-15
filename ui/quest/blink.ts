import { blink, tally, tint, type Look } from './look'
import { pop } from './pop'

export const flash: Look = (g, a, c, r, draw, s, got) => {
  pop(g, a, draw, s.box)
  tint(g, s.name, s.x, s.y, Math.max(blink(a - .3, 3), blink(r, 2)))
  if (s.n > 1) tint(g, tally(s, got), s.cx, s.cy, blink(c, 2, .4))
}
