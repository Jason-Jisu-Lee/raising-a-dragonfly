import '../core/boot/main'
import { SHOW } from '../ui/shop/active'
import { place } from '../world/place/place'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'

const OFF = 500, BOX = [150, 480, 70, 250]
let wait = 0

G.fade = 0
run.paused = false
restart(false, true)
const spots: { x: number; y: number; h: number }[] = []
for (const p of place().perches) if (p.x > BOX[0] && p.x < BOX[1] && p.y > BOX[2] && p.y < BOX[3] && spots.every(q => Math.hypot(p.x - q.x, p.y - q.y) > 50)) spots.push(p)
run.sim.herd.idle = true
run.sim.crew.forEach((m, i) => {
  const r = spots[Math.floor(i * spots.length / run.sim.crew.length)]
  if (r) Object.assign(m, { rest: r, still: true }), Object.assign(m.fly, { x: r.x + 6, y: r.y + 6 })
})
Object.assign(window, {
  show(icon: number, slot: number, crew: number) {
    clearTimeout(wait)
    Object.assign(SHOW, { icon, slot, crew, on: false })
    wait = window.setTimeout(() => Object.assign(SHOW, { on: true, from: performance.now() / 1000 }), OFF)
  },
})
parent.postMessage(0, '*')
