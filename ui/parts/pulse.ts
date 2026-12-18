import type { Ctx } from '../../core/screen/canvas'
import { GLOW as P } from '../../data/game/hints'
import { UI } from '../../data/look/palette'

export function pulse(g: Ctx, u: number, x: number, y: number, w: number, h: number) {
  if (u < 0 || u >= P.n * P.each) return
  g.globalAlpha = Math.sin(Math.PI * (u % P.each) / P.each) ** 2 * P.tint
  g.fillStyle = UI.gold
  g.fillRect(x + 1, y + 1, w - 2, h - 2)
  g.globalAlpha = 1
}
