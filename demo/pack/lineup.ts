import { wrap } from '../../core/math/angle'
import { clamp } from '../../core/math/clamp'
import { spot, type Joiner, type Scene } from './kit'

const ENTRY = 50, CONE = 1, WIDE = 1.2, GAIN = 1 / 30, AHEAD = 100, BRAKE = 40, TURN = .8, LOW = .2

export function lineup(s: Scene, { f }: Joiner, a: number, back: number, dt: number) {
  const [x, y] = spot(s, a, back), c = Math.cos(a), n = Math.sin(a), dx = f.x - x, dy = f.y - y, e = c * dy - n * dx, d = Math.hypot(dx, dy), top = f.top()
  const h = -dx * c - dy * n > Math.abs(e) * CONE ? a - WIDE * 2 / Math.PI * Math.atan(e * GAIN) : Math.atan2(y - n * ENTRY - f.y, x - c * ENTRY - f.x)
  f.seek(f.x + Math.cos(h) * AHEAD, f.y + Math.sin(h) * AHEAD, top * clamp(Math.min(d / BRAKE, (1 + Math.cos(wrap(h - f.ang))) / 2, f.veer() * d * TURN / top / Math.abs(wrap(f.ang - a))), LOW, 1), dt, s.bee.h, false, true)
  f.step(dt, s.t)
  return Math.hypot(x - f.x, y - f.y)
}
