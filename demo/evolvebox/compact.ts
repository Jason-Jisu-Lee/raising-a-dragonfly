import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { badge } from '../../ui/parts/badge'
import { gem } from '../../ui/parts/icons'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { art, button, look, row, type Rect, type State } from './kit'
import { GO, MARKS, NO, RESETTING, TITLE, resets, type Facts } from './words'

export function compact(g: Ctx, f: Facts, s: State) {
  const R = resets(f), n = String(f.ep), lw = width(f.earned) * 2, nw = width(n) * 2, a = W / 2 - 40, b = W / 2 + 40
  const w = Math.max(196, Math.max(...R.map(width)) + 64), h = 186, x = W - w >> 1, y = H - h >> 1
  const r: Rect[] = [[x + 14, y + h - 52, w - 28, 21], [x + 14, y + h - 27, w - 28, 17]]
  panel(g, x, y, w, h, UI.border, UI.panel)
  text(g, TITLE, W / 2, y + 26, UI.text, 'c', undefined, 2)
  badge(g, 'Drain', a - (lw >> 1) - 16, y + 37)
  text(g, f.earned, a + 2, y + 50, UI.text, 'c', undefined, 2)
  art(g, W / 2 - 7, y + 39, UI.dim, 2)
  gem(g, b - (nw >> 1) - 8, y + 43, UI.rare, 5)
  text(g, n, b + 2, y + 50, UI.rare, 'c', undefined, 2)
  text(g, RESETTING, x + 22, y + 76, UI.foe)
  R.forEach((l, i) => row(g, MARKS[i], l, x + 22, y + 90 + i * 14, UI.text))
  button(g, r[0], GO, true, look(s, 0))
  button(g, r[1], NO, false, look(s, 1))
  return r
}
