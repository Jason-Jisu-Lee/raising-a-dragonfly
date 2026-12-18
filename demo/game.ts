import '../core/boot/main'
import { save } from '../core/save/save'
import { LIFE, TIRED, TRAIN } from '../data/game/hints'
import { age, teach } from '../ui/hint/life'
import { since, skip } from '../ui/quest/quest'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { LOOKS } from './looks'

G.fade = 0
LIFE.lines = ['Killing prey gives {lifeblood}']
TRAIN.say[1] = 'Help your {b:dragonfly} be the {apex predator}!'
TIRED.stay = 2

function play(tips: string[], kills: number, stamina = 84) {
  G.worn = 0
  Object.assign(save, { caught: kills ? { fruitfly: kills } : {}, tips, tired: false, quest: 0, count: kills, blood: kills })
  since()
  restart(false, true)
  for (let i = 240; i--;) (tips.length ? run.sim.step : run.sim.idle)(1 / 60, G.clock += 1 / 60)
  age(9)
  run.sim.stamina = stamina
}

const SHOWS: Record<string, () => void> = {
  ...LOOKS,
  '1. First fruit fly': () => play([], 0),
  '2. First kill': () => {
    play(['train'], 1)
    teach(run.sim.fly.x, run.sim.fly.y - 10, 1)
  },
  '3. First objective complete': () => {
    play(['train'], 3, 60)
    Object.assign(save, { quest: 1, count: 0, blood: 8 })
  },
  '4. Out of stamina': () => {
    play(['train', 'aviator'], 3, 30)
    Object.assign(save, { quest: 2, count: 0, blood: 13 })
    since()
    skip()
    Object.assign(globalThis, { ahead: (globalThis as unknown as { ahead: number }).ahead + 4000 })
  },
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
