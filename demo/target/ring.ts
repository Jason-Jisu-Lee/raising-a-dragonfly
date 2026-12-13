import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { held, oval, type Way } from './kit'

const PAD = 0, DROP = 2, SQUASH = .5, PULSE = 1.4, STEP = .1, GROW = 4

function ring(g: Ctx, x: number, y: number, rx: number, front: string, back: string, thick: boolean) {
  for (const [dx, dy, , e] of oval(rx, Math.max(2, Math.round(rx * SQUASH)))) {
    if (!e) continue
    g.fillStyle = dy < 0 ? back : front
    g.fillRect(x + dx, y + dy, 1, 1 + +(thick && dy > 0))
  }
}

export const ground: Way = {
  name: 'Ground ring',
  line: 'A thin pale ring under the prey on hover; a bold red ring that sends out a slow pulse when marked',
  ground(g, s) {
    const rx = s.r + PAD, k = held(s.age, STEP, PULSE / STEP), y = s.y + DROP
    if (!s.mark) return ring(g, s.x, y, rx, UI.border, UI.dim, false)
    if (k < GROW) ring(g, s.x, y, rx + 1 + k, UI.foe, UI.foe, false)
    ring(g, s.x, y, rx, UI.foe, UI.foe, true)
  },
}
