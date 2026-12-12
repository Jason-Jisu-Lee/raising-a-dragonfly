import { HOLD, caught, take, type Joiner, type Scene } from './kit'

export function now(s: Scene, j: Joiner, dt: number) {
  const { f } = j
  f.chase(s.bee, f.top(), dt)
  f.step(dt, s.t)
  if (!caught(s, j)) return
  take(s, j)
  j.side = s.all.filter(o => o.took >= 0 && o !== j).length
  ;[j.state, j.t] = [HOLD, s.t]
}
