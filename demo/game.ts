import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'

G.fade = 0

const mode = (reed: number, pad: number) => () => {
  Object.assign(globalThis, { reedmode: reed || undefined, padmode: pad || undefined })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': mode(0, 0),
  '1. Current cattail colors, leaning': mode(1, 0),
  '2. Flat colors with a dark outline': mode(2, 0),
  '3. Fewer, thicker leaves with a dark outline': mode(3, 0),
  '1. Flat pad with a dark edge, light shadow': mode(0, 1),
  '2. Flat muted pad, light shadow': mode(0, 2),
  '3. Flat muted pad with a dark outline, no shadow': mode(0, 3),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
