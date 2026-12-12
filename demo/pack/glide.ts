import { wrap } from '../../core/math/angle'
import { ease } from '../../world/creatures/blow'
import { HOLD, IN, JOIN, OFF, caught, face, pick, put, take, type Joiner, type Scene } from './kit'

const TIME = .3

export function glide(s: Scene, j: Joiner, dt: number) {
  const { f } = j, { bee } = s
  if (j.state === IN) {
    f.chase(bee, f.top(), dt)
    f.step(dt, s.t)
    if (!caught(s, j)) return
    pick(s, j)
    take(s, j)
    const b = Math.atan2(f.y - bee.y, f.x - bee.x), a = face(s, j)
    j.k = [b, Math.hypot(f.x - bee.x, f.y - bee.y), f.ang, wrap(a + Math.PI - b), wrap(a - f.ang)]
    return void ([j.state, j.t] = [JOIN, s.t])
  }
  const u = ease((s.t - j.t) / TIME), [b, r, a, db, da] = j.k, q = b + db * u, d = r + (OFF - r) * u
  put(s, j, bee.x + Math.cos(q) * d, bee.y + Math.sin(q) * d, a + da * u, dt)
  if (u >= 1) [j.state, j.t] = [HOLD, s.t]
}
