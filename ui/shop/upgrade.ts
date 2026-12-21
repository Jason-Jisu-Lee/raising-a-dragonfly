import { short as brief } from '../../core/math/num'
import { afford, level, price } from '../../core/save/save'
import { COUNT, SPECIAL } from '../../data/lair/open'
import { levels } from '../../data/lair/upgrades'
import { UI } from '../../data/look/palette'
import { novel } from '../lair/fresh'
import { full, short } from '../lair/rules'
import { badge } from '../parts/badge'
import { glow } from './goal'
import type { Look } from './row'

export const bill = (name: string) => short(name).length ? undefined : price(name)

export function upgrade(name: string, hot: boolean): Look {
  const c = bill(name), ok = afford(c), done = full(name), shut = short(name).length > 0, n = level(name), of = levels(name), own = COUNT.includes(name)
  return {
    glow: glow(name), name: own && n ? `${name} (${n + 1})` : name, ok, hot, dot: ok && !shut && !n || novel(name), edge: hot ? UI.gold : UI.line, wide: 13, lv: n, of: own || of < 2 || !isFinite(of) ? 0 : of,
    art: (g, cx, cy) => (g.globalAlpha = ok || done ? 1 : shut ? .3 : .5, badge(g, name, cx - 6, cy - 6), g.globalAlpha = 1),
    ink: done ? UI.dim : SPECIAL.includes(name) ? UI.rare : shut ? UI.dim : hot ? UI.gold : UI.text,
    price: done || shut || !c ? '' : brief(c), mark: done ? 'tick' : shut ? 'lock' : '',
  }
}
