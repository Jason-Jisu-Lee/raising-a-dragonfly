import { clock } from '../../core/math/clock'
import { short } from '../../core/math/num'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { cast, PREY } from '../../data/enemies/enemies'
import { text } from '../text/text'

export const ROWS = 5 + cast(1).length

export function statistics(g: Ctx, left: number, right: number, top: number) {
  const rows: [string, string | number][] = [
    ['Play time', clock(save.time)], ['Lifeblood earned', Math.floor(save.earned)], ['Upgrades bought', save.bought], ['Deaths', save.deaths],
    ['Enemies caught', Object.values(save.caught).reduce((a, b) => a + b, 0)], ...cast(1).map((k): [string, number] => [PREY[k].many, save.caught[k] ?? 0]),
  ]
  rows.forEach(([name, n], i) => {
    text(g, name, left + (i > 4 ? 8 : 0), top + i * 11, i > 4 ? UI.dim : UI.text)
    text(g, typeof n === 'number' ? short(n) : n, right, top + i * 11, UI.accent, 'r')
  })
}
