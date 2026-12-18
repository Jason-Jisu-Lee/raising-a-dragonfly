import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'

G.fade = 0

const mode = (n: number) => () => {
  Object.assign(globalThis, { reedmode: n || undefined })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': mode(0),
  '1. Leaning cattails, flat color with a dark edge': mode(1),
  '2. Leaning cattails, one flat color per leaf': mode(2),
  '3. Leaning cattails, flat color, fewer leaves': mode(3),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
