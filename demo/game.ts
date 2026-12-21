import '../core/boot/main'
import { BACK } from '../data/dragonfly/flight'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'

const AT = [300, 190], MISS = [-16, -12]

G.fade = 0
run.paused = false
Object.assign(window, {
  show(on: number, crew?: number) {
    BACK.on = !!on
    restart(false, true, crew)
    const s = run.sim, p = s.prey.list.find(q => q.kind === 'butterfly')!
    Object.assign(s.fly, { x: AT[0], y: AT[1], ang: 0, speed: s.fly.top() })
    Object.assign(p, { x: AT[0] + MISS[0], y: AT[1] + MISS[1], gx: AT[0] + MISS[0] - 30, gy: AT[1] + MISS[1] - 20, wait: 0, tired: 9 })
    s.herd.mark = p
  },
})
parent.postMessage(0, '*')
