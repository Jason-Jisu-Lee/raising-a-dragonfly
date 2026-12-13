import { short } from '../../core/math/num'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { ep } from '../../data/game/evolve'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { badge } from '../parts/badge'
import { gem } from '../parts/icons'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { art, button, look, row, type Rect, type State } from './kit'

const RESETS = ['Lifeblood', 'Lair upgrades', 'Dragonflies'], MARKS = ['orb', 'jaws', 'fly'] as const, LONG = Math.max(...RESETS.map(width))
const w = Math.max(196, LONG + 64), h = 186, x = W - w >> 1, y = H - h >> 1, left = W - LONG - 18 >> 1
const r: Rect[] = [[x + 14, y + h - 52, w - 28, 21], [x + 14, y + h - 27, w - 28, 17]]

export function sheet(g: Ctx, s: State) {
  const e = short(save.earned), n = String(ep(save.earned)), lw = width(e) * 2, l = W - lw - width(n) * 2 - 69 >> 1, m = l + lw + 29, [gx, gy, gw, gh] = r[0]
  panel(g, x, y, w, h, UI.border, UI.panel)
  text(g, 'Evolve now?', W / 2, y + 26, UI.text, 'c', undefined, 2)
  badge(g, 'Drain', l, y + 37)
  text(g, e, l + 18, y + 50, UI.text, undefined, undefined, 2)
  art(g, m, y + 39, UI.dim, 2)
  gem(g, m + 31, y + 43, UI.rare, 5)
  text(g, n, m + 40, y + 50, UI.rare, undefined, undefined, 2)
  text(g, 'Resetting', W / 2, y + 76, UI.foe, 'c')
  RESETS.forEach((l, i) => row(g, MARKS[i], l, left, y + 90 + i * 14, UI.text))
  button(g, [gx + s.jolt, gy, gw, gh], 'Evolve', true, look(s, 0))
  button(g, r[1], 'Cancel', false, look(s, 1))
  return r
}
