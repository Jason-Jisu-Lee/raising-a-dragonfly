import type { Ctx } from '../../core/screen/canvas'
import { save } from '../../core/save/save'
import { FIGHT } from '../../data/dragonfly/fight'
import { drawPrey } from '../../world/creatures/draw'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { glints } from '../../world/place/glints'
import { place } from '../../world/place/place'
import { GONE, VIEW, WAIT, type Scene } from './kit'

const CHEW = .55, SHADE = .45, LIFT = .7

export function draw(g: Ctx, s: Scene) {
  const chew = (b: number) => 1 + +(b > FIGHT.bite * CHEW), flies = [[s.lead, chew(s.bite)] as const, ...s.all.filter(j => j.state > WAIT && j.state < GONE).map(j => [j.f, j.took >= 0 ? chew(j.bite) : 0] as const)].map(([f, c]) => {
    const [spr, sh] = wear(save.color)(f.heading, f.frame, c, f.lean)
    return { f, spr, sh, half: spr.width >> 1 }
  })
  g.setTransform(1, 0, 0, 1, -VIEW.x, -VIEW.y)
  g.drawImage(place().art, 0, 0)
  glints(g, s.t)
  for (const { f, sh, half } of flies) g.drawImage(sh, Math.round(f.x + f.h * SHADE) - half, Math.round(f.y) - half)
  drawPrey(g, s.bee, s.t, true)
  drawPrey(g, s.bee, s.t)
  flies.forEach(({ f, spr, half }, i) => {
    g.drawImage(spr, Math.round(f.x) - half, Math.round(f.y - f.h * LIFT) - half)
    if (!i) drawPrey(g, s.bee, s.t)
  })
}
