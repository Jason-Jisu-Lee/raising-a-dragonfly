import { clamp } from '../../core/math/clamp'
import { short } from '../../core/math/num'
import { due, left } from '../../core/save/molt'
import { morph, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { veil } from '../parts/veil'
import { text, width } from '../text/text'
import { icon } from './icon'
import { tip } from './tip'

const POP = .5, WIDE = 64, R = W - 4, B = H - 6, X = R - width('20s') - 7 - WIDE, Y = B - 6
let seen = -1, at = -9, hot = false, edge = W

export const molts = {
  hover: (x: number, y: number) => void (hot = x >= edge - 2 && x < R + 2 && y >= B - 12 && y < B + 3),
  draw(g: Ctx) {
    const t = left(), now = performance.now() / 1000
    if (t < 0) return void (seen = -1, edge = W)
    if (seen >= 0 && save.molts > seen) at = now
    seen = save.molts
    const pop = clamp(1 - (now - at) / POP), n = `${short(seen)} (${short(morph.n)})`
    edge = X - 15 - width(n)
    veil(g, to => {
      icon(to, edge, B - 8)
      text(to, n, X - 5, B - 1, UI.text, 'r', UI.panel)
      text(to, Math.ceil(t) + 's', R - 1, B - 1, UI.text, 'r', UI.panel)
      for (const [col, o, w] of [[UI.panel, 1, WIDE], [UI.line, 0, WIDE], [UI.dim, 0, Math.round(WIDE * (1 - t / due()))]] as const) {
        to.fillStyle = col
        to.fillRect(X - o, Y - o, w + o * 2, 3 + o * 2)
      }
      if (!pop) return
      to.globalAlpha = pop
      to.fillStyle = UI.gold
      to.fillRect(X, Y, WIDE, 3)
      text(to, n, X - 5, B - 1, UI.gold, 'r')
      to.globalAlpha = 1
    })
  },
  tip(g: Ctx) {
    if (hot && edge < W) tip(g, edge - 3, B)
  },
}
