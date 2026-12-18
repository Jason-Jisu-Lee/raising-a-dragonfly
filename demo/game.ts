import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'
import { STONES } from './stones'

G.fade = 0

const stones = (n: number) => () => {
  Object.assign(globalThis, { rocks: STONES[n - 1] })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': stones(0),
  '1. Smooth rounded stones': stones(1),
  '2. Angular cracked rocks': stones(2),
  '3. Rounded stones with moss': stones(3),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
