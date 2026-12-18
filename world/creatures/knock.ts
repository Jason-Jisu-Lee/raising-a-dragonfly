import { KNOCK as K } from '../../data/dragonfly/fight'
import type { Prey } from './prey'

export function nudge(p: Prey, t: number) {
  const u = p.knock ?? 0
  if (!K.look || u <= 0) return [0, 0]
  const k = 1 - u / K.time, c = Math.cos(p.kick ?? 0), s = Math.sin(p.kick ?? 0), f = Math.floor(t * 30)
  if (K.look === 1) return [(f * 7 + 3) % 3 - 1, (f * 5 + 1) % 3 - 1]
  if (K.look === 2) {
    const m = Math.round(Math.sin(k * Math.PI * 4) * 1.5)
    return [Math.round(-s * m), Math.round(c * m)]
  }
  if (K.look === 3) return k < .6 ? [Math.round(c * 1.4), Math.round(s * 1.4)] : [0, 0]
  return [0, +(k < .6)]
}
