import type { Ctx } from '../../core/screen/canvas'
import { TRAIN } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import type { Prey } from '../../world/creatures/prey'
import { span } from '../../world/creatures/span'
import type { Sim } from '../../world/hunt/sim'
import { tag } from '../enemy/tag'
import { marks } from '../parts/marks'
import { behind, box } from './box'
import { hint } from './hint'

const LOW = 240, ASIDE = 300

export function train(g: Ctx, sim: Sim, hot: Prey | null, a: number) {
  const t = performance.now() / 1000, down = !!hot && t % .7 < .16
  box(g, TRAIN.press, behind(sim, TRAIN.press, LOW) ? ASIDE : LOW, a, down)
  g.globalAlpha = a
  if (hot && !sim.mark) marks(g, Math.round(hot.x), Math.round(hot.y - hot.h * .7), span(hot), UI.dim), tag(g, hot, span(hot), false, down)
  else hint(g, sim, hot, t)
  g.globalAlpha = 1
}
