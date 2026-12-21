import { short } from '../../core/math/num'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { gain } from '../blood/gain'
import { orb } from '../parts/icons'
import { unpaid } from '../quest/quest'
import { text, width } from '../text/text'

const change = gain(), L = 32, LOW = 322
export const RULES = [110, 340]

export function head(g: Ctx, name: string) {
  const own = save.blood - unpaid(), n = short(Math.round(own), true), k = width(n) * 2 > RULES[0] - L - 15 ? 1 : 2
  text(g, name, L, 52, UI.gold, undefined, undefined, 3)
  text(g, n, L + 11, LOW - (2 - k) * 4, UI.text, undefined, undefined, k)
  orb(g, L + 3, LOW - 7), change(g, own, L + 11, LOW - 18)
  g.fillStyle = UI.line
  for (const at of RULES) g.fillRect(at, 28, 1, 304)
}
