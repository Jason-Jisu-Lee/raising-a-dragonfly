import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'

G.fade = 0

const SHOWS: Record<string, [number, string]> = {
  'Now': [0, ''],
  '1. 3 greens in soft patches': [1, ''],
  '2. 5 greens in soft patches': [2, ''],
  '3. 5 greens in soft patches, more grass marks': [3, ''],
  '1. No outline on lily pads': [0, 'p'],
  '2. No outline on rocks': [0, 'r'],
  '3. No outline on flowers': [0, 'f'],
  '4. No outline on lily pads, rocks and flowers': [0, 'prf'],
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    const [pondmode, bare] = SHOWS[name]
    Object.assign(globalThis, { pondmode, bare })
    remake()
    restart(false, true)
  },
})
