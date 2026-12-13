import { shed } from '../../core/save/shed'
import { adopt, keep, morph, save, slots } from '../../core/save/save'
import { skip } from '../../ui/quest/quest'
import { settle } from '../place/place'
import { restart } from './run'

let last = save.slot

export function snap() {
  do last = (last + 1) % slots.length
  while (last === save.slot)
  keep(last)
  return last + 1
}

export function load(i: number) {
  const { got = 0, morph: grown, ...kept } = structuredClone(slots[i]?.started ? slots[i]! : {})
  shed()
  Object.assign(morph, grown)
  adopt({ ...kept, slot: last = i })
  skip()
  save.got = got
  settle()
  restart(false, true)
}
