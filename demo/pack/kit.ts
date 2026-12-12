import { wrap } from '../../core/math/angle'
import { own } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { FIGHT } from '../../data/dragonfly/fight'
import { FLY, VARY } from '../../data/dragonfly/flight'
import { reach } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import type { Flight } from '../../world/dragonfly/flight'

export const SIDES = [2.1, -2.1, Math.PI], VIEW = { x: 160, y: 92, w: 320, h: 180 }, WAIT = 0, IN = 1, JOIN = 2, HOLD = 3, OUT = 4, GONE = 5
export const OFF = DF.mouth * DF.scale + reach({ kind: 'bumblebee' } as Prey)

export type Joiner = { f: Flight; side: number; state: number; t: number; took: number; bite: number; k: number[] }
export type Scene = { lead: Flight; bee: Prey; all: Joiner[]; t: number; way: number; bite: number }

export const face = (s: Scene, j: Joiner) => s.lead.ang + SIDES[j.side]
export const spot = (s: Scene, a: number, back = 0): [number, number] => [s.bee.x - Math.cos(a) * (OFF + back), s.bee.y - Math.sin(a) * (OFF + back)]
export const caught = (s: Scene, { f }: Joiner) => Math.hypot(s.bee.x - f.x - Math.cos(f.ang) * DF.headAt * DF.scale, s.bee.y - f.y - Math.sin(f.ang) * DF.headAt * DF.scale) < FLY.catch * own('reach')

export function pick(s: Scene, j: Joiner) {
  const b = Math.atan2(j.f.y - s.bee.y, j.f.x - s.bee.x), gap = (k: number) => Math.abs(wrap(s.lead.ang + SIDES[k] + Math.PI - b))
  j.side = SIDES.map((_, k) => k).filter(k => !s.all.some(o => o.side === k)).reduce((a, k) => gap(k) < gap(a) ? k : a)
}

export function take(s: Scene, j: Joiner) {
  j.f.speed = Math.min(j.f.speed, FIGHT.slide)
  j.took = s.t
  j.bite = FIGHT.bite / own('bite')
}

export function put(s: Scene, j: Joiner, x: number, y: number, a: number, dt: number) {
  const { f } = j, spin = wrap(a - f.ang) / dt / f.veer()
  f.seek(f.x, f.y, 0, dt, FLY.height)
  ;[f.ang, f.x, f.y] = [a, x, y]
  f.step(dt, s.t)
  if (j.state !== JOIN) return
  ;[f.x, f.y] = [x, y]
  if (Math.abs(spin) >= VARY.spin) f.lean = Math.sign(spin)
}
