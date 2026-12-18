import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'

G.fade = 0

const SHOWS = ['Now', '1. Dark outline on everything, 2 flat tones', '2. Dark outline on everything, 1 flat tone', '3. Dark outline on rocks and cattails only']

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    Object.assign(globalThis, { pondmode: SHOWS.indexOf(name) })
    remake()
    restart(false, true)
  },
})
