import { clamp } from '../../core/math/clamp'
import type { Look } from './look'

const IN = .5, HOP = .3, SHAKE = 1

export const slide: Look = (g, a, c, r, draw, s) => {
  const e = 1 - (1 - clamp(a / IN)) ** 3, w = clamp(r / SHAKE), dx = Math.round(-(1 - e) * (s.x + s.w + 8) + (r >= 0 && w < 1 ? Math.sin(w * Math.PI * 6) * 3 * (1 - w) : 0))
  g.save()
  g.translate(dx, 0)
  draw(g, 0, Math.round(Math.sin(Math.PI * clamp(c / HOP)) * 3))
  g.restore()
}
