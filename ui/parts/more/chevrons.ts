import type { Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'

const WIDE = 11, TALL = 6, SLOW = .7

export function chevrons(g: Ctx, x: number, y: number, w: number, h: number, top: number, full: number) {
  const cx = x + (w - WIDE >> 1), bob = performance.now() / 1000 / SLOW & 1
  for (let up = 1; up >= 0; up--) {
    if (up ? top <= 0 : top >= full - h) continue
    const at = up ? y - TALL - 1 : y + h
    g.fillStyle = UI.night
    g.fillRect(cx - 3, at, WIDE + 6, TALL + 1)
    g.fillStyle = UI.gold
    for (let i = 0; i < TALL; i++) {
      const n = Math.min(2, TALL - i), ry = up ? at + TALL - i - bob : at + i + bob
      g.fillRect(cx + i, ry, n, 1)
      g.fillRect(cx + WIDE - i - n, ry, n, 1)
    }
  }
}
