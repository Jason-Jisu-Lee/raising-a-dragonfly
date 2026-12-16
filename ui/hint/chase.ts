import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { TRAIN as T } from '../../data/game/hints'
import { H, W } from '../../data/look/screen'
import type { Sim } from '../../world/hunt/sim'
import { note } from '../parts/note'
import { width } from '../text/text'

const WIDE = Math.max(...T.chase.map(width)) + 10, TALL = 29
let last = 9, up = false

export function chase(g: Ctx, { fly, mark }: Sim, u: number) {
  const y = Math.round(fly.y - fly.h * .7)
  if (u < last) up = y > 100 && !!mark && mark.y > fly.y
  last = u
  g.globalAlpha = clamp(Math.min(u, T.hold - u) / T.out)
  note(g, T.chase, clamp(Math.round(fly.x - WIDE / 2), 2, W - WIDE - 2), clamp(up ? y - 40 - TALL : y + 22, 28, H - TALL - 2), false, false, WIDE, true)
  g.globalAlpha = 1
}
