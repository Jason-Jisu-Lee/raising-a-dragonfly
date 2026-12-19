import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'

if (new URLSearchParams(location.search).get('scene')) {
  G.fade = 0
  run.paused = false
  restart(false, true)
}
