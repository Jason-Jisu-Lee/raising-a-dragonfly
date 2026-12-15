import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { icon } from './icon'
import { B, count, fit, glow, label, R } from './plan'

const MOST = 20, WIDE = MOST * 3 + 9, TALL = 26, X = R - WIDE, Y = B - TALL

export function ticks(g: Ctx, t: number, of: number, n: string, pop: number) {
  const secs = Math.ceil(t)
  panel(g, X, Y, WIDE, TALL, UI.line, UI.night)
  icon(g, X + 3, Y + 3)
  count(g, n, X + 18 + width(n), Y + 12, pop)
  text(g, label(t), X + WIDE - 5, Y + 12, UI.text, 'r')
  for (let i = Math.ceil(of); i--;) {
    const x = X + 5 + i * 3
    g.fillStyle = UI.line
    g.fillRect(x, Y + 20, 2, 2)
    if (i >= secs) continue
    g.globalAlpha = i === secs - 1 ? t - i : 1
    g.fillStyle = UI.dim
    g.fillRect(x, Y + 17, 2, 5)
    g.globalAlpha = 1
    glow(g, x, Y + 17, 2, 5, pop)
  }
  fit(X, Y, WIDE, TALL)
}
