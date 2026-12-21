import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import { FLY, STAMINA } from '../../data/dragonfly/flight'
import type { Perch } from '../place/kit'
import type { Sim } from './sim'

export function perch(s: Sim, r: Perch, dt: number) {
  const { fly } = s
  if (!fly.perched && s.gap(r) < 3) Object.assign(fly, { perched: true, speed: 0, x: r.x, y: r.y, base: r.h, h: fly.h + (r.y - fly.y) / .7 })
  if (!fly.perched) {
    if (s.lift?.r !== r) s.lift = { r, d: Math.max(3, s.gap(r)), h: fly.base }
    fly.seek(r.x, r.y, fly.top() * FLY.rest, dt, r.h)
    fly.base = s.lift.h + (r.h - s.lift.h) * clamp(1 - (s.gap(r) - 3) / (s.lift.d - 3))
    return
  }
  s.stamina = Math.min(100, s.stamina + STAMINA.regen * own('rest') * dt)
  if (s.stamina < STAMINA.wake) return
  if (s.herd.idle) s.still = true
  else s.leave()
}
