import { shed } from '../../core/save/shed'
import { adopt, keep, morph, save, slots } from '../../core/save/save'
import { slotPick } from '../../ui/front/slots'
import { skip } from '../../ui/quest/quest'
import { settle } from '../place/place'
import { restart } from './run'

export const saved = { word: '', until: 0 }
export const stash = slotPick(i => {
  keep(i)
  Object.assign(saved, { word: 'Slot ' + (i + 1), until: performance.now() + 900 })
}, 'Save to slot')

export function load(i: number) {
  const { got = 0, morph: grown, ...kept } = structuredClone(slots[i]?.started ? slots[i]! : {})
  shed()
  Object.assign(morph, grown)
  adopt({ ...kept, slot: i })
  skip()
  save.got = got
  settle()
  restart(false, true)
}
