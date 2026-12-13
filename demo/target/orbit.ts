import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { drawPrey } from '../../world/creatures/draw'
import { held, oval, type Seen, type Way } from './kit'

const SQUASH = .5, STEPS = 24, SPIN = [2.4, 1], COUNT = [2, 3], ARC = [.7, 1.2], SNAP = .3, WIDE = 10, PAD = 1, TAU = 2 * Math.PI

function arcs(g: Ctx, s: Seen, front: boolean) {
  const k = +s.mark, rx = s.r + PAD + k * Math.round(WIDE * (1 - Math.min(1, s.age / SNAP)) ** 2), ry = Math.max(2, Math.round(rx * SQUASH)), at = held(s.t, SPIN[k] / STEPS, STEPS) / STEPS * TAU
  g.fillStyle = s.mark ? UI.foe : UI.border
  for (let i = 0; i < COUNT[k]; i++) {
    const a = at + i / COUNT[k] * TAU
    for (const [dx, dy, b, e] of oval(rx, ry)) if (e && dy > 0 === front && ((a - b) % TAU + TAU) % TAU < ARC[k]) g.fillRect(s.x + dx, s.y + dy, 1, 1)
    if (Math.sin(a) > 0 === front) g.fillRect(Math.round(s.x + Math.cos(a) * rx) - 1, Math.round(s.y + Math.sin(a) * ry) - 1, 2, 2)
  }
}

export const orbit: Way = {
  name: 'Orbit',
  line: 'Comets circle the prey, passing behind and in front of it: two slow pale ones on hover, three red ones that spiral in when marked',
  body(g, s) {
    arcs(g, s, false)
    drawPrey(g, s.p, s.t)
    arcs(g, s, true)
  },
}
