import { gaps, MOLT } from '../../data/game/molt'
import { grow, morph, own, save } from './save'

export const due = () => (morph.bag.length || morph.bag.push(...gaps()), morph.bag[0])
export const left = () => own('molt') ? due() - morph.t : -1
export const each = () => MOLT.add * (own('adapt') ? MOLT.more ** (Math.min(morph.n, MOLT.max) / MOLT.every | 0) : 1)

export function molt(dt: number) {
  if (!own('molt') || (morph.t += dt) < due()) return false
  morph.t -= morph.bag.shift()!
  Object.assign(save, { molts: save.molts + 1, bulk: save.bulk + each() })
  morph.n++
  grow()
  return true
}
