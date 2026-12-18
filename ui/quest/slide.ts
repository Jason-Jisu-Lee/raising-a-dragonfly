import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'

const IN = .5, HOP = .3, SHAKE = 1

export function slide(g: Ctx, a: number, c: number, r: number, far: number, draw: (up: number) => void) {
  const w = clamp(r / SHAKE), dx = r < 0 ? -((1 - clamp(a / IN)) ** 3) * far : Math.sin(w * Math.PI * 6) * 3 * (1 - w)
  g.save()
  g.translate(Math.round(dx), 0)
  draw(Math.round(Math.sin(Math.PI * clamp(c / HOP)) * 3))
  g.restore()
}
