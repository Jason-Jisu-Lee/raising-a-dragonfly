import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'

G.fade = 0

const SHOWS = ['Now', 'Flat with outline', '1. Darker lower edge', '2. Darker lower edge, light top edge, thin veins', '3. Same as 2 with a small shadow']

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    Object.assign(globalThis, { pondmode: SHOWS.indexOf(name) })
    remake()
    restart(false, true)
  },
})
