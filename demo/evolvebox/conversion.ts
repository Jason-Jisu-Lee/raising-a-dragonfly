import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { gem, orb } from '../../ui/parts/icons'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { art, pair, row, rule, type State } from './kit'
import { GO, KEEP, KEEP_MARKS, KEEPING, LOSE_MARKS, LOSING, NO, TITLE, lose, type Facts } from './words'

export function conversion(g: Ctx, f: Facts, s: State) {
  const L = lose(f), cw = Math.max(...L.map(width)) + 18, kw = Math.max(...KEEP.map(width)) + 18, w = cw + kw + 50, h = 196, x = W - w >> 1, y = H - h >> 1
  const a = W / 2 - 58, b = W / 2 + 58, n = String(f.ep), lw = width(f.earned) * 2, nw = width(n) * 2
  panel(g, x, y, w, h, UI.border, UI.panel)
  text(g, TITLE, W / 2, y + 18, UI.text, 'c')
  orb(g, a - (lw >> 1) - 6, y + 39)
  text(g, f.earned, a + 4, y + 46, UI.text, 'c', undefined, 2)
  art(g, 'right', W / 2 - 7, y + 35, UI.dim, 2)
  gem(g, b - (nw >> 1) - 8, y + 39, UI.rare, 5)
  text(g, n, b + 4, y + 46, UI.rare, 'c', undefined, 2)
  text(g, 'lifeblood earned', a, y + 62, UI.dim, 'c')
  text(g, 'Evolution Points', b, y + 62, UI.dim, 'c')
  rule(g, x + 12, y + 73, w - 24)
  const lx = x + 16, kx = lx + cw + 18
  text(g, LOSING, lx, y + 91, UI.foe)
  text(g, KEEPING, kx, y + 91, UI.life)
  L.forEach((l, i) => row(g, LOSE_MARKS[i], l, lx, y + 105 + i * 14, UI.text))
  KEEP.forEach((l, i) => row(g, KEEP_MARKS[i], l, kx, y + 105 + i * 14, UI.text))
  return pair(g, y + h - 27, s, GO, NO)
}
