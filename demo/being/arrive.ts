import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UNKNOWN as U } from '../../data/game/unknown'
import { W } from '../../data/look/screen'
import { note } from '../../ui/parts/note'
import { width } from '../../ui/text/text'
import { R, strange } from '../../world/unknown/look'
import { SAY } from './words'

const NW = width(SAY.come[0]) + 10

export function arrive(g: Ctx, t: number, come: number) {
  const u = t - come
  if (u < 0) return
  strange(g, Math.round(-R + (U.peek + R) * (1 - (1 - clamp(u / 1.5)) ** 2)), 170, t)
  note(g, SAY.come, W - NW >> 1, 150)
}
