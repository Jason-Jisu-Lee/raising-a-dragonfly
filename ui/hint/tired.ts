import type { Ctx } from '../../core/screen/canvas'
import type { Sim } from '../../world/hunt/sim'
import { chevron } from '../parts/chevron'

export function tired(g: Ctx, { fly, rest }: Sim, u: number) {
  if (rest && !fly.perched) chevron(g, Math.round(rest.x) - 2, Math.round(rest.y - rest.h * .7) - 12 - +(u % .8 > .4), 1)
}
