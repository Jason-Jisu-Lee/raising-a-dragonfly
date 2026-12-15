import { UI } from '../../data/look/palette'
import { swell, type Look } from './look'
import { pop } from './pop'

const WAIT = .4, IN = .6, STAY = 2.5, OUT = 1, FAR = 5, ARM = 6

export const corners: Look = (g, a, _, r, draw, s) => {
  pop(g, a, draw, s.box)
  const k = Math.max(swell(a - WAIT, IN, STAY, OUT), swell(r, IN, STAY - 1, OUT))
  if (!k) return
  g.globalAlpha = k
  for (let o = 1; o >= 0; o--) {
    g.fillStyle = o ? UI.panel : UI.gold
    for (let n = 0; n < 4; n++) {
      const x = n & 1 ? s.x + s.w + FAR - 1 : s.x - FAR, y = n & 2 ? s.py + FAR : s.y - 7 - FAR
      g.fillRect((n & 1 ? x - ARM + 1 : x) - o, y - o, ARM + 2 * o, 1 + 2 * o)
      g.fillRect(x - o, (n & 2 ? y - ARM + 1 : y) - o, 1 + 2 * o, ARM + 2 * o)
    }
  }
  g.globalAlpha = 1
}
