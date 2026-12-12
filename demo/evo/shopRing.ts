import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../../ui/text/text'
import { wrap } from '../../ui/text/wrap'
import { GEN, MORE } from './shopData'
import { fly, shape } from './shopFly'
import { act, card, row, type State } from './shopKit'
import { unlocks } from './shopUnlocks'

const X = 434, Y = 180, CW = 112, MY = 158, RX = 504, SPOT = [[X - CW / 2, 254], [RX, MY - 17], [X - CW / 2, 62]]

export function ring(g: Ctx, s: State, hot: string, t: number) {
  const [k, v] = hot.split(':'), q = /^(pick|page|later)$/.test(k) && +v >= 0 ? +v : -1, see = q < 0 ? s.page : q
  const on = (p: number) => s.open.includes(p) || q === p, ink = (p: number) => s.open.includes(p) ? UI.rare : hot === act(s, p) && !s.open.length ? UI.gold : UI.line
  const f = shape(X, Y, on(0), t), [wx, wy] = f.wing, [, fy] = f.fang
  g.fillStyle = ink(2)
  g.fillRect(X, 96, 1, fy - 96)
  g.fillStyle = ink(1)
  g.fillRect(wx, wy, RX - wx, 1)
  g.fillStyle = ink(0)
  g.fillRect(X, f.tail, 1, 254 - f.tail)
  fly(g, f, { body: on(0), wings: on(1), fangs: on(2) }, t)
  ;[0, 1, 2].forEach(p => card(g, s, p, SPOT[p][0], SPOT[p][1], CW, hot))
  if (see >= 0) return unlocks(g, see, see === s.page, hot)
  GEN.forEach((u, i) => row(g, s, u, 24, 60 + i * 34, 212, hot))
  if (s.open.length) return
  text(g, 'Pick one', 307, MY - 2, UI.rare, 'c', undefined, 2)
  wrap(MORE, CW).forEach((l, i) => text(g, l, 307, MY + 14 + i * 11, UI.dim, 'c'))
}
