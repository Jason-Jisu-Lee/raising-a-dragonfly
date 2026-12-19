import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import { blend, type Ctx } from '../../core/screen/canvas'
import { AUTO, CLAMP, DART, WIND } from '../../data/dragonfly/fight'
import type { Stat } from '../../data/dragonfly/stats'
import { UI } from '../../data/look/palette'
import { FIRED } from '../../world/hunt/fired'
import type { Sim } from '../../world/hunt/sim'
import { badge } from '../parts/badge'
import { sweep } from '../parts/disc'
import { note } from '../parts/note'
import { box } from '../parts/panel'
import { width } from '../text/text'

const Y = 7, SIZE = 17, STEP = 19, ROOM = width('+99') + 10, GLOW = .3, PEAK = .8, FLASH = .35
const LIST: [name: string, stat: Stat, key?: 'cool' | 'wind' | 'lull' | 'nip', total?: number][] = [
  ['Dart', 'dart', 'cool', DART.cool], ['Auto Target', 'auto', 'lull', AUTO.lull], ['Auto Dart', 'autodart'], ['Chain Dart', 'again'], ['Second Wind', 'wind', 'wind', WIND.cool], ['Wing Clip', 'clip'], ['Double Bite', 'twice'],
  ['Perch Hunter', 'perch'], ['Refuel', 'fuel'], ['Ambush', 'ambush'], ['Bleed', 'bleed'], ['Sixth Sense', 'sixth'], ['Counter', 'counter'], ['Blood Rush', 'rush'], ['Death Grip', 'grip'], ['Clamp', 'autoclamp', 'nip', CLAMP.cool],
]

export function cools() {
  let x0 = -99, over = -1
  const owned = () => LIST.filter(([, stat]) => own(stat))
  return {
    hover(x: number, y: number) {
      const i = Math.floor((x - x0) / STEP)
      over = y >= Y && y < Y + SIZE && i >= 0 && i < owned().length && x - x0 - i * STEP < SIZE ? i : -1
      return false
    },
    click: () => false,
    on: () => over >= 0,
    draw(g: Ctx, sim: Sim, edge: number) {
      const now = performance.now() / 1000
      x0 = edge + ROOM
      owned().forEach(([name, stat, key, total = 1], i) => {
        const flash = clamp(1 - (now - (FIRED[stat] ?? -9)) / FLASH), x = x0 + i * STEP, lone = sim.crew.length < 2, part = key && lone ? clamp(sim[key] / total) : 0
        const lit = key ? lone ? 0 : clamp(Math.max(...sim.crew.map(m => 1 - (total - m[key]) / GLOW))) : 0
        box(g, x, Y, SIZE, SIZE, !key && flash ? blend(UI.line, UI.gold, flash) : lit ? blend(UI.line, UI.border, lit * PEAK) : UI.line, UI.panel)
        g.globalAlpha = part ? .45 : 1
        badge(g, name, x + 2, Y + 2)
        g.globalAlpha = 1
        if (part) sweep(g, x + 8, Y + 8, 7, 1, UI.text, 1 - part, false)
        if (key || !flash) return
        g.globalAlpha = flash * .35
        g.fillStyle = UI.gold
        g.fillRect(x + 1, Y + 1, SIZE - 2, SIZE - 2)
        g.globalAlpha = 1
      })
    },
    tip(g: Ctx) {
      const it = owned()[over]
      if (it) note(g, [it[0]], x0 + over * STEP, Y + SIZE + 3)
    },
  }
}
