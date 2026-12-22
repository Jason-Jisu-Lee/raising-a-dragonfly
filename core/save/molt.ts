import { MOLT } from '../../data/game/molt'
import { grow, morph, own, save } from './save'

export const full = () => save.molts >= MOLT.cap
export const left = () => own('molt') ? full() ? 0 : MOLT.gap - morph.t : -1
export const each = () => MOLT.add * (own('adapt') ? MOLT.more ** (Math.min(morph.n, MOLT.max) / MOLT.every | 0) : 1)

export function molt(dt: number) {
  if (!own('molt') || full() || (morph.t += dt) < MOLT.gap) return false
  morph.t -= MOLT.gap
  Object.assign(save, { molts: save.molts + 1, bulk: save.bulk + each() })
  morph.n++
  grow()
  return true
}
