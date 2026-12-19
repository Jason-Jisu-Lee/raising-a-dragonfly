import '../core/boot/main'
import { rite } from '../ui/lair/molting/moment'
import { lair } from '../world/game/notices'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'

const scene = new URLSearchParams(location.search).get('scene')

if (scene) {
  G.fade = 0
  run.paused = false
  restart(false, true)
}
if (scene === 'lair') lair.open(0)

Object.assign(globalThis, { molt: () => rite.start(), gold: () => run.sim.prey.list.forEach(p => p.gold = true) })
