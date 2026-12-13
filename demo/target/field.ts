import { grow, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FIGHT } from '../../data/dragonfly/fight'
import { UI } from '../../data/look/palette'
import { tag } from '../../ui/enemy/tag'
import { bar, LIFE } from '../../ui/parts/bar'
import { drawPrey, under } from '../../world/creatures/draw'
import { top } from '../../world/creatures/ghost'
import type { Prey } from '../../world/creatures/prey'
import { span } from '../../world/creatures/span'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { hunt } from '../../world/hunt/hunt'
import type { Member } from '../../world/hunt/sim'
import { glints } from '../../world/place/glints'
import { place, where } from '../../world/place/place'
import { stems } from '../../world/place/stems'
import type { Seen, Way } from './kit'

const SHADE = .45, LIFT = .7, CHEW = .55, MATE = [18, 22]

where.stage = 1
Object.assign(save, { got: 5, fed: true, marked: false, rare: false, levels: { 'Auto Target': 1, 'Sharp Jaws': 10, 'Sharper Jaws': 5, 'Long Wings': 5, 'Efficient Lungs': 10, 'More Efficient Lungs': 5 } })
grow()
export const sim = hunt()
Object.assign(hunt(sim).fly, { x: sim.fly.x + MATE[0], y: sim.fly.y + MATE[1] })

function pose(m: Member) {
  const { fly } = m, [spr, sh] = wear(save.color)(fly.heading, fly.frame, m.held ? 1 + +(m.bite > FIGHT.bite * CHEW) : 0, fly.lean)
  return { m, spr, sh, half: spr.width >> 1, x: Math.round(fly.x), y: Math.round(fly.y - fly.h * LIFT) }
}

export function draw(g: Ctx, t: number, way: Way, hot: Prey | null, mark: Prey | null, age: number) {
  const crew = sim.crew.map(pose), reeds = stems(place()), caught = new Set(crew.map(c => c.m.held))
  const shown = [...new Set([mark, hot])].filter(p => !!p).map((p): Seen => ({ p, x: Math.round(p.x), y: Math.round(p.y - p.h * LIFT), r: span(p), hot: p === hot, mark: p === mark, age, t }))
  const one = (p: Prey) => {
    const s = shown.find(s => s.p === p)
    if (s && way.body) way.body(g, s)
    else drawPrey(g, p, t)
  }
  g.drawImage(place().art, 0, 0)
  for (const s of shown) way.ground?.(g, s)
  glints(g, t)
  sim.fx.litter(g)
  for (const p of sim.prey.list) drawPrey(g, p, t, true)
  for (const c of crew) g.drawImage(c.sh, Math.round(c.m.fly.x + c.m.fly.h * SHADE) - c.half, Math.round(c.m.fly.y) - c.half)
  reeds.under(g)
  for (const p of sim.prey.list) if (!caught.has(p)) one(p)
  const drawn = new Set<Prey>()
  for (const c of crew) {
    const h = c.m.held, low = !!h && !drawn.has(h) && under(h)
    if (low) one(h!)
    g.drawImage(c.spr, c.x - c.half, c.y - c.half)
    reeds.over(g, c.x, c.y, c.m.fly.y)
    if (!h || drawn.has(h)) continue
    drawn.add(h)
    if (!low) one(h)
    if (h !== hot) bar(g, Math.round(h.x), Math.round(h.y - h.h * LIFT) + (Math.sin(c.m.fly.ang) > .35 ? 7 : -9), Math.max(0, h.hp) / top(h), LIFE, UI.foe)
  }
  for (const s of shown) way.over?.(g, s)
  sim.fx.numbers(g)
  if (hot) tag(g, hot, span(hot), sim.crew.some(m => m.held === hot && m.fly.y < hot.y), false, caught.has(hot))
}
