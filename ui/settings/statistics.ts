import { clock } from '../../core/math/clock'
import { short } from '../../core/math/num'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { cast, PREY } from '../../data/enemies/enemies'
import { WILD } from '../../data/game/wild'
import { text } from '../text/text'

export const ROWS = 4
const first = PREY[cast(1).find(k => !PREY[k].unlock)!].name

export function statistics(g: Ctx, left: number, right: number, top: number) {
  const rows: [string, string | number][] = [
    ['Play time', clock(save.time)], ['Total lifeblood', Math.floor(save.earned)],
    ['Furthest unlocked', WILD.slice(0, save.most).filter(w => w.kind).pop()?.name ?? first], ['Times evolved', save.evolved],
  ]
  rows.forEach(([name, n], i) => {
    text(g, name, left, top + i * 11, UI.text)
    text(g, typeof n === 'number' ? short(n) : n, right, top + i * 11, UI.accent, 'r')
  })
}
