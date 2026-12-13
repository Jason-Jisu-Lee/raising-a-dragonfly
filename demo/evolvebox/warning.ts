import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { gem } from '../../ui/parts/icons'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { BLOOD, art, pair, row, rule, type State } from './kit'
import { GO, KEEP, KEEP_MARKS, KEEPING, LOSE_MARKS, LOSING, NO, TITLE, from, gain, lose, type Facts } from './words'

export function warning(g: Ctx, f: Facts, s: State) {
  const L = lose(f), w = Math.max(...L.map(width)) + 70, h = 240, x = W - w >> 1, y = H - h >> 1, lx = x + 20
  panel(g, x, y, w, h, UI.foe, UI.panel)
  g.fillStyle = BLOOD
  g.fillRect(x + 3, y + 3, w - 6, 26)
  art(g, 'warn', W / 2 - (width(TITLE) * 2 >> 1) - 16, y + 11, UI.rare)
  text(g, TITLE, W / 2 + 6, y + 23, UI.text, 'c', undefined, 2)
  text(g, LOSING, lx, y + 45, UI.foe)
  L.forEach((l, i) => row(g, LOSE_MARKS[i], l, lx, y + 58 + i * 14, UI.text))
  rule(g, x + 12, y + 110, w - 24)
  gem(g, lx + 6, y + 123, UI.rare, 3)
  text(g, gain(f), lx + 18, y + 127, UI.rare)
  text(g, from(f), lx + 18, y + 139, UI.dim)
  rule(g, x + 12, y + 149, w - 24)
  text(g, KEEPING, lx, y + 164, UI.dim)
  KEEP.forEach((l, i) => row(g, KEEP_MARKS[i], l, lx, y + 176 + i * 12, UI.dim))
  return pair(g, y + h - 27, s, GO, NO)
}
