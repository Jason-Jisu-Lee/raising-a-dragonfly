import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'

G.fade = 0

const SHOWS = ['Now', '1. No outline', '2. Soft green outline', '3. Dark outline, open at the bottom']

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    Object.assign(globalThis, { pondmode: SHOWS.indexOf(name) })
    remake()
    restart(false, true)
  },
})
