import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { BIRD as B } from '../../data/game/bird'
import { box } from './box'

export function huge(g: Ctx, u: number) {
  if (u >= 0 && u <= B.hold) box(g, [B.say], B.low, clamp(Math.min(u / B.edge, (B.hold - u) / B.edge)), undefined, 1)
}
