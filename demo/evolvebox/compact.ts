import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { gem } from '../../ui/parts/icons'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { button, look, type Rect, type State } from './kit'
import { GO, NO, RESETS, TITLE, from, gain, type Facts } from './words'

export function compact(g: Ctx, f: Facts, s: State) {
  const w = width(RESETS) + 32, h = 150, x = W - w >> 1, y = H - h >> 1, G = gain(f), r: Rect[] = [[x + 14, y + h - 52, w - 28, 21], [x + 14, y + h - 27, w - 28, 17]]
  panel(g, x, y, w, h, UI.border, UI.panel)
  text(g, TITLE, W / 2, y + 26, UI.text, 'c', undefined, 2)
  gem(g, W / 2 - (width(G) >> 1) - 4, y + 44, UI.rare, 3)
  text(g, G, W / 2 + 6, y + 48, UI.rare, 'c')
  text(g, from(f), W / 2, y + 60, UI.dim, 'c')
  text(g, RESETS, W / 2, y + 78, UI.foe, 'c')
  button(g, r[0], GO, true, look(s, 0))
  button(g, r[1], NO, false, look(s, 1))
  return r
}
