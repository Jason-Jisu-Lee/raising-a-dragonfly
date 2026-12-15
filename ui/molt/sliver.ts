import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../text/text'
import { icon } from './icon'
import { B, count, fit, glow, R, SEC } from './plan'

const TALL = 29, X = R - 4, Y = B - TALL - 1, TX = R - 8

export function sliver(g: Ctx, t: number, of: number, n: string, pop: number) {
  const up = Math.round(TALL * (1 - t / of)), x = Math.min(count(g, n, TX, B - 11, pop, UI.panel), TX - SEC) - 1
  icon(g, TX - 12, Y - 1)
  text(g, Math.ceil(t) + 's', TX, B - 1, UI.text, 'r', UI.panel)
  g.fillStyle = UI.panel
  g.fillRect(X - 1, Y - 1, 5, TALL + 2)
  g.fillStyle = UI.line
  g.fillRect(X, Y, 3, TALL)
  g.fillStyle = UI.dim
  g.fillRect(X, Y + TALL - up, 3, up)
  glow(g, X, Y, 3, TALL, pop)
  fit(x, Y - 1, R - x, TALL + 2)
}
