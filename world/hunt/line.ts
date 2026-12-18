import { turn, wrap } from '../../core/math/angle'
import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { EXTRA } from '../../data/dragonfly/fight'
import { FLY } from '../../data/dragonfly/flight'
import { H, W } from '../../data/look/screen'
import { reach } from '../creatures/draw'
import type { Prey } from '../creatures/prey'
import type { Member, Sim } from './sim'

const SIDES = [0, 2.1, -2.1, Math.PI, 1.05, -1.05, .5], RING = 50, BACK = 20, CARROT = .5, STEP = 1, NEAR = 2, FACE = .5, SETTLE = .12

export const biters = (s: Sim, h: Prey) => s.crew.filter(m => m.held === h).sort((a, b) => a.took - b.took)
const face = (l: Member, k: number) => l.fly.ang - SIDES[l.side] + SIDES[k]
const off = (h: Prey) => DF.mouth * DF.scale + reach(h)
const room = ({ fly }: Sim, x: number, y: number) => [clamp(x, 0, W), clamp(y, fly.h * .7, H + fly.h * .7)]
const away = ({ fly }: Sim, x: number, y: number) => x < 0 || x > W || y < fly.h * .7 || y > H + fly.h * .7

function seat(s: Sim, h: Prey, l: Member, k = s.side) {
  const a = face(l, k), c = Math.cos(a), n = Math.sin(a), r = off(h), x = h.x - c * r, y = h.y - n * r
  return [...room(s, x, y), a, +(away(s, x, y) || away(s, x - c * BACK, y - n * BACK))]
}

export function lined(s: Sim, h: Prey) {
  const { fly, lag } = s, [x, y, a, out] = seat(s, h, biters(s, h)[0])
  lag[0] = fly.x - x
  lag[1] = fly.y - y
  return Math.hypot(lag[0], lag[1]) < (s.boost > 0 ? FLY.catch * own('reach') : NEAR) && (out || Math.abs(wrap(fly.ang - a)) < FACE)
}

export function approach(s: Sim, h: Prey, max: number, dt: number) {
  const { fly, crew } = s, l = biters(s, h)[0], held = (k: number) => crew.some(m => m.held === h && m.side === k), b = Math.atan2(fly.y - h.y, fly.x - h.x)
  if (!l) return fly.chase(h, max, dt)
  if (s.side < 0 || held(s.side)) {
    const gap = (k: number) => {
      const [, , a, out] = seat(s, h, l, k)
      return Math.abs(wrap(a + Math.PI - b)) + out * 2 * Math.PI
    }
    const free = SIDES.slice(0, EXTRA.pack).map((_, k) => k).filter(k => !held(k)), open = free.filter(k => !crew.some(m => m.fly !== fly && m.side === k && !m.held && !m.rest && !m.away && m.mark === h))
    s.side = (open.length ? open : free).reduce((a, k) => gap(k) < gap(a) ? k : a)
  }
  const [x, y, a, out] = seat(s, h, l), c = Math.cos(a), n = Math.sin(a), dx = fly.x - x, dy = fly.y - y, along = -dx * c - dy * n, q = b + clamp(wrap(a + Math.PI - b), -STEP, STEP), r = RING + off(h)
  const [tx, ty] = out ? [x, y] : along > Math.abs(c * dy - n * dx) ? [x - c * along * CARROT, y - n * along * CARROT] : room(s, h.x + Math.cos(q) * r, h.y + Math.sin(q) * r)
  fly.seek(tx, ty, max, dt, h.h)
}

export function hold(s: Sim, h: Prey, l: Member, dt: number, t: number) {
  const { fly, lag } = s, a = face(l, s.side), r = off(h), u = (1 - Math.min(1, (t - s.took) / SETTLE)) ** 2
  fly.ang = turn(fly.ang, a, fly.veer() * dt)
  ;[fly.x, fly.y] = [h.x - Math.cos(a) * r + lag[0] * u, h.y - Math.sin(a) * r + lag[1] * u]
}
