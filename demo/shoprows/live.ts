import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { foe } from '../../ui/enemy/card'
import { details } from '../../ui/parts/details'
import { veil } from '../../ui/parts/veil'
import { upgradeCard } from '../../ui/shop/card'
import { jig, now } from '../../ui/shop/plan'
import { SAMPLES } from './data'
import type { Layout, Out, Rect } from './kit'

const FLASH = .3

export function live(l: Layout) {
  let hot = -1, down = -1, out: Out = [[0, 0, 0, 0], [], 0]
  const no: number[] = [], won: number[] = [], on = (x: number, y: number, [a, b, w, h]: Rect) => x >= a && x < a + w && y >= b && y < b + h, at = (x: number, y: number) => out[1].findIndex(r => on(x, y, r))
  const f = { st: (i: number) => i === down ? 2 : i === hot ? 1 : 0, jig: (i: number) => jig(no[i]), top: 0 }
  return {
    l,
    wide: () => out[0][2],
    move(x: number, y: number) {
      const i = at(x, y)
      if (i >= 0 && i !== hot) sound('tap')
      if (i !== hot) down = -1
      hot = i
    },
    press(x: number, y: number) {
      const i = at(x, y)
      if (i < 0) return
      down = i
      if (SAMPLES[i].ok) won[i] = now(), sound('buy')
      else no[i] = now(), sound('tired')
    },
    lift: () => void (down = -1),
    roll: (x: number, y: number, d: number) => void (on(x, y, out[0]) && (f.top += d * out[2])),
    draw(g: Ctx) {
      veil(g, to => void (out = l.draw(to, f)))
      out[1].forEach(([x, y, w, h], i) => {
        const u = now() - (won[i] ?? -9), d = u * 10 | 0
        if (u >= FLASH || !w) return
        g.globalAlpha = 1 - u / FLASH
        g.fillStyle = d ? UI.gold : '#fff'
        g.fillRect(x - d, y - d - 1, w + d * 2, 1)
        g.fillRect(x - d, y + h + d, w + d * 2, 1)
        g.fillRect(x - d - 1, y - d, 1, h + d * 2)
        g.fillRect(x + w + d, y - d, 1, h + d * 2)
        g.globalAlpha = 1
      })
    },
    card(g: Ctx, mx: number, my: number) {
      const s = SAMPLES[hot], r = out[1][hot], right = out[0][0] - 2
      if (!s) return
      if (s.item) upgradeCard(g, s.item, true, right, r[1] - 2, s.lock || s.done ? undefined : s.cost, s.ok, s.need)
      else details(g, foe(s.kind!), (t, w) => [right - w, clamp(r[1] - 2, 4, H - t - 4)], mx, my)
    },
  }
}
