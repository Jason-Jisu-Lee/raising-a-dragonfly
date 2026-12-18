import { instore } from '../../core/save/armed'
import type { Ctx } from '../../core/screen/canvas'
import type { Page } from '../../data/game/info'
import { RARE } from '../../data/game/rare'
import { UI } from '../../data/look/palette'
import { rich } from '../text/rich'
import { text } from '../text/text'

const WIDE = 292, SIDE = 62, COLS = [0, 48, 102, 146, 194, 226]
const TABLE = [['Kind', 'Chance', 'Health', 'Damage', 'LB', 'Kill bonus'], ...RARE.kinds.map(k => [k.name, '1 in ' + k.odds, 'x' + k.hp, 'x' + k.power, 'x' + k.pay, 'x' + k.gift])]

export function page(g: Ctx | null, [, , blocks, table]: Page, x: number, y: number, v = +instore()) {
  if (table) {
    if (g) TABLE.forEach((row, i) => row.forEach((cell, c) => text(g, cell, x + COLS[c], y + (i && 1 + i * 13), !i ? UI.dim : !c ? RARE.kinds[i - 1].ink : c > 4 ? UI.accent : UI.text)))
    y += 62
  }
  for (const [head, lines, ink = UI.gold] of blocks) {
    const dx = head ? SIDE : 0
    if (g && head) text(g, head, x, y, ink)
    for (const l of lines) {
      const say = typeof l === 'string' ? l : l[v]
      if (say) y = rich(g, say, x + dx, y, WIDE - dx)
    }
    y += 5
  }
  return y - 5
}
