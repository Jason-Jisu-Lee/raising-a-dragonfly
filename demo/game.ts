import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'

G.fade = 0

const SHOWS = ['Now', '1. Old cattails with a dark outline, set along the shore', '2. Old cattails without an outline, set along the shore', '3. Old cattails with a soft green outline, set along the shore']

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    Object.assign(globalThis, { pondmode: SHOWS.indexOf(name) })
    remake()
    restart(false, true)
  },
})
