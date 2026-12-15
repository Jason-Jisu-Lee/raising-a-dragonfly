import { gaps, MOLT } from '../../data/game/molt'
import { grow, morph, own, save } from './save'

export const due = () => (morph.bag.length || morph.bag.push(...gaps()), morph.bag[0])
export const full = () => morph.n >= MOLT.max
export const left = () => !own('molt') ? -1 : full() ? 0 : due() - morph.t
export const each = () => MOLT.add * (own('adapt') ? MOLT.more ** (morph.n / MOLT.every | 0) : 1)

export function molt(dt: number) {
  if (!own('molt') || full() || (morph.t += dt) < due()) return
  morph.t -= morph.bag.shift()!
  Object.assign(save, { molts: save.molts + 1, bulk: save.bulk + each() })
  morph.n++
  grow()
}
