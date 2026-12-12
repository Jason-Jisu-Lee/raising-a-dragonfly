import { turn, wrap } from '../../core/math/angle'
import { clamp } from '../../core/math/clamp'
import { ease } from '../../world/creatures/blow'
import { HOLD, IN, JOIN, face, pick, put, spot, take, type Joiner, type Scene } from './kit'
import { lineup } from './lineup'

const STAGE = 10, CATCH = 8, SPRING = 12, HOVER = .25, STILL = .5, AIM = .04, WIND = .12, DIP = 2, LUNGE = .12, OVER = 1.5, SETTLE = .15, HIT = WIND + LUNGE

export function strike(s: Scene, j: Joiner, dt: number) {
  const { f } = j, k = j.k
  if (j.side < 0) pick(s, j)
  const a = face(s, j), [sx, sy] = spot(s, a, STAGE)
  if (j.state === IN) {
    if (lineup(s, j, a, STAGE, dt) >= CATCH) return
    ;[j.k, j.state, j.t] = [[f.x - sx, f.y - sy, Math.cos(f.ang) * f.speed, Math.sin(f.ang) * f.speed, -1], JOIN, s.t]
    return
  }
  for (const i of [0, 1]) k[i] += (k[i + 2] -= (SPRING * SPRING * k[i] + 2 * SPRING * k[i + 2]) * dt) * dt
  const b = turn(f.ang, a, f.veer() * dt), t = k[4] < 0 ? 0 : s.t - k[4], [x, y] = spot(s, a, STAGE + DIP * ease(t / WIND) - (STAGE + DIP + OVER) * clamp((t - WIND) / LUNGE) ** 2 + OVER * ease((t - HIT) / SETTLE))
  put(s, j, x + k[0], y + k[1], b, dt)
  if (k[4] < 0 && s.t - j.t >= HOVER && Math.hypot(k[0], k[1]) < STILL && Math.abs(wrap(b - a)) < AIM) k[4] = s.t
  if (t >= HIT && j.took < 0) take(s, j)
  if (t >= HIT + SETTLE) [j.state, j.t] = [HOLD, s.t]
}
