import { short as brief } from '../../core/math/num'
import { afford, level, price } from '../../core/save/save'
import { COUNT, SPECIAL } from '../../data/lair/open'
import { levels } from '../../data/lair/upgrades'
import { UI } from '../../data/look/palette'
import { full, short } from '../lair/rules'
import { badge } from '../parts/badge'
import type { Look } from './row'

export const bill = (name: string) => short(name).length ? undefined : price(name)

export function upgrade(name: string, hot: boolean): Look {
  const c = bill(name), ok = afford(c), done = full(name), shut = short(name).length > 0, n = level(name), of = levels(name)
  return {
    name, ok, hot, dot: ok && !shut && !n, edge: hot ? UI.gold : UI.line, wide: 13, mid: true,
    art: (g, cx, cy) => (g.globalAlpha = ok || done ? 1 : .4, badge(g, name, cx - 6, cy - 6), g.globalAlpha = 1),
    ink: done ? UI.dim : SPECIAL.includes(name) ? UI.rare : hot && !shut ? UI.gold : UI.text,
    lv: n && COUNT.includes(name) ? String(n + 1) : n && of > 1 ? isFinite(of) ? `${n}/${of}` : String(n) : '',
    price: done || shut || !c ? '' : brief(c), mark: done ? 'tick' : shut ? 'lock' : '',
  }
}
