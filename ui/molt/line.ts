import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../text/text'
import { icon } from './icon'
import { B, count, fit, glow, R, SEC } from './plan'

const WIDE = 64, X = R - SEC - 7 - WIDE, Y = B - 6

export function line(g: Ctx, t: number, of: number, n: string, pop: number) {
  const x = count(g, n, X - 5, B - 1, pop, UI.panel) - 15
  icon(g, x, B - 10)
  g.fillStyle = UI.panel
  g.fillRect(X - 1, Y - 1, WIDE + 2, 5)
  g.fillStyle = UI.line
  g.fillRect(X, Y, WIDE, 3)
  g.fillStyle = UI.dim
  g.fillRect(X, Y, Math.round(WIDE * (1 - t / of)), 3)
  glow(g, X, Y, WIDE, 3, pop)
  text(g, Math.ceil(t) + 's', R - 1, B - 1, UI.text, 'r', UI.panel)
  fit(x + 1, B - 10, R - x - 1, 11)
}
