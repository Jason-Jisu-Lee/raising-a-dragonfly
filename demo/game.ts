import '../core/boot/main'
import { save } from '../core/save/save'
import { TRY } from '../data/game/demo'
import { age } from '../ui/hint/life'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'

G.fade = 0

function first(look: number) {
  Object.assign(save, { caught: {}, tips: [], quest: 0, count: 0, blood: 0 })
  restart(false, true)
  for (let i = 240; i--;) run.sim.step(1 / 60, G.clock += 1 / 60)
  age(9)
  TRY.train = look
}

const SHOWS: Record<string, () => void> = {
  '1. Two boxes': () => first(1),
  '2. Two boxes, big text': () => first(2),
  '3. Big text, no top box': () => first(3),
  '4. Black bars': () => first(4),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
