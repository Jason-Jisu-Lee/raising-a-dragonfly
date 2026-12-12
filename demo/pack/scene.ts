import { turn, wrap } from '../../core/math/angle'
import { own } from '../../core/save/save'
import { FIGHT } from '../../data/dragonfly/fight'
import { FLY } from '../../data/dragonfly/flight'
import type { Prey } from '../../world/creatures/prey'
import { flight } from '../../world/dragonfly/flight'
import { GONE, HOLD, IN, JOIN, OFF, OUT, VIEW, WAIT, face, put, spot, type Joiner, type Scene } from './kit'
import { WAYS } from './ways'

const LEAD = { x: 309, y: 186, ang: -.35 }, ENTER = [[.3, 200, -16, 1.75], [1.3, 336, 70, 3], [2.3, 110, 196, -1.2]], STAY = 2.5, PEEL = 1.2, LOOSE = .35, EXIT = 400, PAST = 30, SEED = .37, END = 16

export const scene = (way: number): Scene => ({
  lead: Object.assign(flight(LEAD.x, LEAD.y), { ang: LEAD.ang }), way, t: 0, bite: 0,
  bee: { kind: 'bumblebee', seed: SEED, wings: true, flash: 0 } as Prey,
  all: ENTER.map(() => ({ f: flight(0, 0), side: -1, state: WAIT, t: 0, took: -1, bite: 0, k: [] })),
})

export const done = (s: Scene) => s.t > END || s.all.every(j => j.state === GONE)

function go(s: Scene, j: Joiner) {
  const b = face(s, j) + Math.PI, near = [s.lead, ...s.all.filter(o => o !== j).map(o => o.f)].map(f => wrap(Math.atan2(f.y - s.bee.y, f.x - s.bee.x) - b)).reduce((a, d) => Math.abs(d) < Math.abs(a) ? d : a), e = b - Math.sign(near) * PEEL
  ;[j.k, j.took, j.state] = [[s.bee.x + Math.cos(e) * EXIT, s.bee.y + Math.sin(e) * EXIT], -1, OUT]
}

function leave(s: Scene, { f, k: [x, y] }: Joiner, dt: number) {
  const want = Math.atan2(y - f.y, x - f.x)
  if (Math.abs(wrap(want - f.ang)) > LOOSE) {
    f.seek(f.x, f.y, 0, dt, FLY.height)
    f.ang = turn(f.ang, want, f.veer() * dt)
  } else f.seek(x, y, f.top(), dt, FLY.height)
  f.step(dt, s.t)
}

export function tick(s: Scene, dt: number) {
  const { lead: L, bee, all } = s
  s.t += dt
  L.seek(L.x, L.y, 0, dt, FLY.height)
  Object.assign(bee, { x: L.x + Math.cos(L.ang) * OFF, y: L.y + Math.sin(L.ang) * OFF, vx: Math.cos(L.ang) * L.speed, vy: Math.sin(L.ang) * L.speed, h: L.h, ang: L.ang + Math.PI })
  L.step(dt, s.t)
  if ((s.bite -= dt) <= 0) s.bite += FIGHT.bite / own('bite')
  all.forEach((j, i) => {
    const [at, x, y, ang] = ENTER[i], { f } = j
    if (j.state === WAIT && s.t >= at) j.state = (Object.assign(f, { x: VIEW.x + x, y: VIEW.y + y, ang, speed: f.top() }), IN)
    if (j.state === IN || j.state === JOIN) WAYS[s.way].go(s, j, dt)
    else if (j.state === HOLD) put(s, j, ...spot(s, face(s, j)), face(s, j), dt)
    else if (j.state === OUT) leave(s, j, dt)
    if (j.state === OUT && (f.x < VIEW.x - PAST || f.x > VIEW.x + VIEW.w + PAST || f.y < VIEW.y - PAST || f.y > VIEW.y + VIEW.h + PAST)) j.state = GONE
    if (j.took >= 0 && (j.bite -= dt) <= 0) j.bite += FIGHT.bite / own('bite')
  })
  if (all.every(j => j.state === HOLD) && s.t >= Math.max(...all.map(j => j.t)) + STAY) all.forEach(j => go(s, j))
}
