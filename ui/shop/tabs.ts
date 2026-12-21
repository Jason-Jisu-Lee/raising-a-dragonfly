import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { TAB, UI } from '../../data/look/palette'
import { badge } from '../parts/badge'
import { critter } from '../parts/critter'
import { dot } from '../parts/dot'
import { box, panel } from '../parts/panel'
import { text, width } from '../text/text'
import { SW, X, Y } from './plan'
import type { Zones } from './zones'

const PAD = 5, TW = 26, TH = 26, STEP = TH + 2, RISE = .18, FLASH = .07, HOP = [-2, -4, -4, -2, 0, 1], ART: Record<string, string> = { Anatomy: 'Sharp Jaws', Instinct: 'Dart', Swarm: 'Dragonfly', Appetite: 'Siphon', Wildlife: 'Ghost Prey' }, tabY = (i: number) => Y + PAD + i * STEP

export function tabName(g: Ctx, name: string, i: number) {
  const w = width(name) + 10, y = tabY(i) + 1
  panel(g, X - 4 - w, y, w, 18, UI.gold, UI.panel)
  text(g, name, X - w + 1, y + 12, TAB[name] ?? UI.gold)
}

export function tabs(g: Ctx, z: Zones, list: [name: string, age: number, edge: string, fresh: boolean][]) {
  const h = PAD * 2 + list.length * STEP - 2, bug = critter('butterfly')
  z.add('rail', X, Y, SW, h)
  panel(g, X, Y, SW, h, UI.border, UI.night)
  list.forEach(([n, u, edge, fresh], i) => {
    const x = X + PAD, y = tabY(i), dy = HOP[u * 30 | 0] ?? 0
    z.add('tab:' + n, x, y, TW, TH)
    g.globalAlpha = clamp(u / RISE)
    box(g, x, y, TW, TH, u < FLASH ? UI.text : edge, UI.panel)
    if (ART[n]) badge(g, ART[n], x + 6, y + 7 + dy)
    else g.drawImage(bug, x + (TW - bug.width >> 1), y + (TH - bug.height >> 1) + dy)
    if (fresh) dot(g, x + TW - 3, y - 1)
    g.globalAlpha = 1
  })
  return [X, Y, SW, h]
}
