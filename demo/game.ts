import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'
import { BLOOMS } from './blooms'

G.fade = 0

const mode = (n: number) => () => {
  Object.assign(globalThis, { flora: n ? { mode: n, poses: BLOOMS } : undefined })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': mode(0),
  '1. Flowers turn and lean differently': mode(1),
  '2. Turn and lean, loose mixed drifts': mode(2),
  '3. Turn and lean, one kind per clump': mode(3),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
