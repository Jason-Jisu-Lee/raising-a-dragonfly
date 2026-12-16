import type { Ctx } from '../../../core/screen/canvas'
import { TRY } from '../../../data/game/demo'
import { UI } from '../../../data/look/palette'
import type { Zones } from '../../shop/zones'

const WIDE = 11, TALL = 6, STEP = 5, SIDE = 10, REACH = 17, SLOW = .7

function arrow(g: Ctx, x: number, y: number, way: number) {
  for (let i = 0; i < TALL; i++) {
    const n = Math.min(2, TALL - i)
    g.fillRect(x + i, y + i * way, n, 1)
    g.fillRect(x + WIDE - i - n, y + i * way, n, 1)
  }
}

export function chevrons(g: Ctx, z: Zones, x: number, y: number, w: number, h: number, top: number, full: number) {
  const cx = x + (w - WIDE >> 1), bob = performance.now() / 1000 / SLOW & 1
  for (const way of [-1, 1]) {
    if (way < 0 ? top <= 0 : top >= full - h) continue
    const at = (way < 0 ? y : y + h - 1) + way * ((TRY.arrows ? 1 : 7) + bob)
    if (TRY.arrows) {
      z.add('more:' + way, cx - SIDE, way < 0 ? y - REACH : y + h, WIDE + SIDE * 2, REACH)
      g.fillStyle = UI.panel
      g.fillRect(cx + 5, at + way, 1, 1)
    }
    for (let n = 0; n < 10; n++) {
      g.fillStyle = n < 9 ? UI.panel : '#fff'
      for (const k of [0, STEP]) arrow(g, cx + (n < 9 ? n % 3 - 1 : 0), at + k * way + (n < 9 ? (n / 3 | 0) - 1 : 0), way)
    }
  }
}
