import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../../ui/text/text'
import { wrap } from '../../ui/text/wrap'
import { MORE } from './shopData'
import { fly, shape } from './shopFly'
import { act, card, items, row, shut, type State } from './shopKit'

const X = 434, Y = 180, CW = 112, MY = 158, SPOT = [[X - CW / 2, 254], [252, MY - 17], [X - CW / 2, 62], [504, MY - 17]]

export function ring(g: Ctx, s: State, hot: string, t: number) {
  items(s.page).forEach((u, i) => row(g, s, u, 24, 60 + i * 34, 212, hot, shut(s, s.page)))
  const peek = (p: number) => s.open.includes(p) || hot === `pick:${p}`, ink = (p: number) => s.open.includes(p) ? UI.rare : hot === act(s, p) && !s.open.length ? UI.gold : UI.line
  const f = shape(X, Y, peek(0), t), [wx, wy] = f.wing, [fx, fy] = f.fang
  g.fillStyle = ink(2)
  g.fillRect(X, 96, 1, fy - 96)
  g.fillStyle = ink(1)
  g.fillRect(364, wy, wx - 364, 1)
  g.fillStyle = ink(0)
  g.fillRect(X, f.tail, 1, 254 - f.tail)
  fly(g, f, t)
  g.fillStyle = UI.rare
  if (peek(1)) g.fillRect(wx - 1, wy - 1, 3, 3)
  if (peek(2)) g.fillRect(fx - 1, fy - 1, 3, 3)
  ;[0, 1, 2].forEach(p => card(g, s, p, SPOT[p][0], SPOT[p][1], CW, hot))
  if (s.open.length) return card(g, s, -1, SPOT[3][0], SPOT[3][1], CW, hot)
  text(g, 'Pick one', 560, MY - 2, UI.rare, 'c', undefined, 2)
  wrap(MORE, CW).forEach((l, i) => text(g, l, 560, MY + 14 + i * 11, UI.dim, 'c'))
}
