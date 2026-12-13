import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { disc, sweep } from '../../ui/parts/disc'
import { gem } from '../../ui/parts/icons'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { DEEP, LIT, art, pair, row, rule, type State } from './kit'
import { HOLD, KEEP, KEEP_MARKS, KEEPING, LOSE_MARKS, LOSING, NO, TITLE, lose, type Facts } from './words'

export function ringed(g: Ctx, f: Facts, s: State) {
  const L = lose(f), lw = Math.max(...L.map(width)) + 18, w = lw + 60, h = 276, x = W - w >> 1, y = (H - h >> 1) + 8, lx = W - lw >> 1, n = '+' + f.ep
  panel(g, x, y, w, h, UI.rare, UI.panel)
  panel(g, x + 2, y + 2, w - 4, h - 4, DEEP, UI.panel)
  for (const [r, c] of [[15, UI.rare], [14, UI.rare], [13, DEEP]] as const) disc(g, W / 2, y, r, c)
  if (s.fill) sweep(g, W / 2, y, 12, s.fill, LIT)
  gem(g, W / 2, y, s.fill || Math.floor(s.t * 3) % 2 ? LIT : UI.rare, 6)
  text(g, TITLE, W / 2, y + 31, UI.text, 'c')
  text(g, f.earned + ' lifeblood earned', W / 2, y + 47, UI.text, 'c')
  art(g, 'down', W / 2 - 5, y + 52, UI.dim, 2)
  gem(g, W / 2 - width(n) - 6, y + 77, UI.rare, 5)
  text(g, n, W / 2 + 5, y + 84, UI.rare, 'c', undefined, 2)
  text(g, 'Evolution Points', W / 2, y + 98, UI.dim, 'c')
  rule(g, x + 14, y + 107, w - 28)
  text(g, LOSING, W / 2, y + 122, UI.foe, 'c')
  L.forEach((l, i) => row(g, LOSE_MARKS[i], l, lx, y + 134 + i * 14, UI.text))
  text(g, KEEPING, W / 2, y + 198, UI.dim, 'c')
  KEEP.forEach((l, i) => row(g, KEEP_MARKS[i], l, lx, y + 210 + i * 12, UI.dim))
  return pair(g, y + h - 27, s, HOLD, NO)
}
