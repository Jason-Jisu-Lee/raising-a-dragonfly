import { sound } from '../../audio/player/sound'
import { short } from '../../core/math/num'
import { own, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { blood } from '../../ui/blood/blood'
import { gain } from '../../ui/blood/gain'
import { cools } from '../../ui/cool/cool'
import { nav } from '../../ui/nav/nav'
import { owed, quest } from '../../ui/quest/quest'
import { width } from '../../ui/text/text'
import { render } from '../../world/game/render'
import { hunt } from '../../world/hunt/hunt'
import { where } from '../../world/place/place'

where.stage = 1
export const sim = hunt()
for (let i = 1; i <= own('mates'); i++) Object.assign(hunt(sim).fly, { x: sim.fly.x + 18 * i, y: sim.fly.y + 22 * (i % 2 ? 1 : -1) })
const cd = cools(), change = gain(), icons = nav([0, 0, 0, 0].map(() => () => {}))
let t = 0

export function field(g: Ctx, dt: number) {
  sim.step(dt, t += dt)
  if (sim.herd.crunch) sim.herd.crunch = false, sound('crunch')
  render(g, sim, t, true, null, null, false, -1, false, false)
  const shown = save.blood - owed(), edge = blood(g, shown, false, false)
  cd.draw(g, sim, 24 + width(short(Math.round(shown), true)))
  change(g, shown, edge + 6, 19)
  quest(g, 9)
  icons.draw(g, false, false)
}
