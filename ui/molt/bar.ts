import { clamp } from '../../core/math/clamp'
import { short } from '../../core/math/num'
import { full, left } from '../../core/save/molt'
import { morph, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { MOLT } from '../../data/game/molt'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { veil } from '../parts/veil'
import { text, width } from '../text/text'
import { icon } from './icon'
import { pct, tip } from './tip'

const BEATS = 3, FADE = .4, WIDE = 64, R = W - 4, B = H - 6, X = R - width('120s') - 7 - WIDE, Y = B - 6
let seen = -1, bulk = 0, gift = 0, at = -9, hot = false, edge = W

export const molts = {
  hover: (x: number, y: number) => void (hot = x >= edge - 2 && x < R + 2 && y >= B - 12 && y < B + 3),
  draw(g: Ctx) {
    const t = left(), now = performance.now() / 1000
    if (t < 0) return void (seen = -1, edge = W)
    if (seen >= 0 && save.molts > seen) [at, gift] = [now, save.bulk - bulk]
    ;[seen, bulk] = [save.molts, save.bulk]
    const u = now - at, n = `${short(seen)} (${short(morph.n)})`
    edge = X - 15 - width(n)
    veil(g, to => {
      icon(to, edge, B - 8)
      text(to, n, X - 5, B - 1, UI.text, 'r', UI.panel)
      text(to, full() ? 'Max' : Math.ceil(t) + 's', R - 1, B - 1, UI.text, 'r', UI.panel)
      for (const [col, o, w] of [[UI.panel, 1, WIDE], [UI.line, 0, WIDE], [UI.dim, 0, Math.round(WIDE * (1 - t / MOLT.gap))]] as const) {
        to.fillStyle = col
        to.fillRect(X - o, Y - o, w + o * 2, 3 + o * 2)
      }
    })
    if (u >= BEATS) return
    g.globalAlpha = 1 - u % 1
    g.fillStyle = UI.gold
    g.fillRect(X, Y, WIDE, 3)
    text(g, n, X - 5, B - 1, UI.gold, 'r')
    g.globalAlpha = clamp(Math.min(u, BEATS - u) / FADE)
    if (!hot) text(g, `Molt: +${pct(gift)} of base damage and health`, R - 1, B - 18, UI.gold, 'r', UI.panel)
    g.globalAlpha = 1
  },
  tip(g: Ctx) {
    if (hot && edge < W) tip(g, edge - 3, B)
  },
}
