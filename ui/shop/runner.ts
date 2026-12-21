import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { now } from './plan'

export const RUN = { base: '#4f9bb8', tail: UI.aim, head: '#d6efff', speed: 32, long: 16, tip: 6, count: 2 }

export function runner(g: Ctx, x: number, y: number, n: number) {
  const m = n - 2, all = m * 4, from = Math.floor(now() * RUN.speed)
  for (let r = 0; r < RUN.count; r++) for (let i = RUN.long; i--;) {
    const at = (from + r * all / RUN.count - i + all) % all, d = at % m, side = at / m | 0
    g.fillStyle = i < RUN.tip ? RUN.head : RUN.tail
    if (d) g.fillRect(x + [d, m, m - d, 0][side], y + [0, d, m, m - d][side], 2, 2)
  }
}
