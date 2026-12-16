import '../core/boot/main'
import { save } from '../core/save/save'
import { age } from '../ui/hint/life'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'

G.fade = 0

function play(tips: string[], stamina: number) {
  Object.assign(save, { caught: tips.length ? { fruitfly: 1 } : {}, tips, tired: false, quest: 0, count: tips.length ? 1 : 0, blood: tips.length ? 1 : 0 })
  restart(false, true)
  for (let i = 240; i--;) run.sim.step(1 / 60, G.clock += 1 / 60)
  age(9)
  run.sim.stamina = stamina
}

const SHOWS: Record<string, () => void> = {
  '1. First fruit fly': () => play([], 84),
  '2. Half stamina': () => play(['train'], 50),
  '3. Out of stamina': () => play(['train', 'half'], 0),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
