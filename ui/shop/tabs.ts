import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../parts/badge'
import { critter } from '../parts/critter'
import { box, panel } from '../parts/panel'
import { PAD, SW, X, Y } from './plan'
import type { Zones } from './zones'

const TW = 30, TH = 18, STEP = TH + 2, RISE = .18, FLASH = .07, HOP = [-2, -4, -4, -2, 0, 1], ART: Record<string, string> = { Anatomy: 'Sharp Jaws', Instinct: 'Dart', Swarm: 'Dragonfly', Appetite: 'Siphon', Wildlife: 'Ghost Prey' }

export const TAB = [X + PAD, Y + PAD, TW, TH]
export const tabY = (i: number) => Y + PAD + i * STEP

export function tabs(g: Ctx, z: Zones, list: [name: string, age: number, edge: string][]) {
  const h = PAD * 2 + list.length * STEP - 2, bug = critter('butterfly')
  z.add('rail', X, Y, SW, h)
  panel(g, X, Y, SW, h, UI.border, UI.panel)
  list.forEach(([n, u, edge], i) => {
    const x = X + PAD, y = tabY(i), dy = HOP[u * 30 | 0] ?? 0
    z.add('tab:' + n, x, y, TW, TH)
    g.globalAlpha = clamp(u / RISE)
    box(g, x, y, TW, TH, u < FLASH ? UI.text : edge, UI.panel)
    if (ART[n]) badge(g, ART[n], x + 9, y + 3 + dy)
    else g.drawImage(bug, x + (TW - bug.width >> 1), y + (TH - bug.height >> 1) + dy)
    g.globalAlpha = 1
  })
  return [X, Y, SW, h]
}
