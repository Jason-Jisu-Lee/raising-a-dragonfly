import type { Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'

const WIDE = 11, TALL = 6, STEP = 5, OFF = 7, SLOW = .7

function arrow(g: Ctx, x: number, y: number, way: number) {
  for (let i = 0; i < TALL; i++) {
    const n = Math.min(2, TALL - i)
    g.fillRect(x + i, y + i * way, n, 1)
    g.fillRect(x + WIDE - i - n, y + i * way, n, 1)
  }
}

export function chevrons(g: Ctx, x: number, y: number, w: number, h: number, top: number, full: number) {
  const cx = x + (w - WIDE >> 1), bob = performance.now() / 1000 / SLOW & 1
  for (const way of [-1, 1]) {
    if (way < 0 ? top <= 0 : top >= full - h) continue
    const at = (way < 0 ? y : y + h - 1) + way * (OFF + bob)
    for (let n = 0; n < 10; n++) {
      g.fillStyle = n < 9 ? UI.panel : '#fff'
      for (const k of [0, STEP]) arrow(g, cx + (n < 9 ? n % 3 - 1 : 0), at + k * way + (n < 9 ? (n / 3 | 0) - 1 : 0), way)
    }
  }
}
