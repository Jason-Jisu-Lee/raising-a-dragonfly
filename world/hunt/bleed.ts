import { BLEED } from '../../data/dragonfly/fight'
import { PREY } from '../../data/enemies/enemies'
import { top } from '../creatures/ghost'
import { ring, slay } from './eat'
import type { Sim } from './sim'

export function bleed(s: Sim, dt: number, t: number) {
  const { list } = s.prey
  for (let i = 0; i < list.length; i++) {
    const p = list[i]
    if (p.bleed <= 0) continue
    const was = p.bleed, k = PREY[p.kind]
    p.bleed -= dt
    p.hp -= top(p) * BLEED.share * Math.min(dt, was) * ring(s, p)
    if (Math.floor(was / BLEED.drip) !== Math.floor(p.bleed / BLEED.drip)) s.fx.drip(p.x + Math.random() * 2 - 1, p.y, p.h)
    if (p.hp > 0) continue
    if (p.wings) s.fx.shed(p.x, p.y, p.h, k.wing)
    slay(s, p, t, p.x, p.y - p.h * .7 - 10, false)
    i--
  }
}
