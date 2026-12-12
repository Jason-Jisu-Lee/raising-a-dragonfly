import { wrap } from '../../core/math/angle'
import { ease } from '../../world/creatures/blow'
import { HOLD, IN, JOIN, caught, face, pick, put, spot, take, type Joiner, type Scene } from './kit'
import { lineup } from './lineup'

const NEAR = 2, SETTLE = .12

export function line(s: Scene, j: Joiner, dt: number) {
  const { f } = j
  if (j.side < 0) pick(s, j)
  const a = face(s, j), [sx, sy] = spot(s, a)
  if (j.state === IN) {
    if (lineup(s, j, a, 0, dt) >= NEAR && !caught(s, j)) return
    take(s, j)
    j.k = [f.x - sx, f.y - sy, wrap(f.ang - a)]
    return void ([j.state, j.t] = [JOIN, s.t])
  }
  const u = 1 - ease((s.t - j.t) / SETTLE)
  put(s, j, sx + j.k[0] * u, sy + j.k[1] * u, a + j.k[2] * u, dt)
  if (!u) [j.state, j.t] = [HOLD, s.t]
}
